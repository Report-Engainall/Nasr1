BEGIN;

-- Product brands are tenant-owned and are deliberately inaccessible through
-- direct browser table grants. All reads and writes go through these RPCs.
CREATE OR REPLACE FUNCTION public.list_admin_product_brands(
  p_include_inactive boolean DEFAULT true
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_actor uuid := public.current_profile_id();
  v_org uuid := public.current_organization_id();
  v_result jsonb;
BEGIN
  IF auth.uid() IS NULL OR v_actor IS NULL OR v_org IS NULL
     OR p_include_inactive IS NULL
     OR NOT EXISTS (
       SELECT 1
       FROM public.profiles p
       WHERE p.id = v_actor
         AND p.auth_user_id = auth.uid()
         AND p.organization_id = v_org
         AND p.is_active = true
     )
     OR NOT EXISTS (
       SELECT 1
       FROM public.organizations o
       WHERE o.id = v_org AND o.is_active = true
     )
     OR NOT EXISTS (
       SELECT 1
       FROM public.user_roles r
       WHERE r.profile_id = v_actor
         AND r.role IN ('admin', 'manager')
     ) THEN
    RAISE EXCEPTION USING ERRCODE = '42501',
      MESSAGE = 'active admin or manager profile required';
  END IF;

  SELECT pg_catalog.jsonb_build_object(
    'brands',
    COALESCE(
      pg_catalog.jsonb_agg(
        pg_catalog.jsonb_build_object(
          'id', b.id,
          'name', b.name,
          'name_en', b.name_en,
          'is_active', b.is_active,
          'products_count', b.products_count,
          'active_products_count', b.active_products_count,
          'created_at', b.created_at,
          'updated_at', b.updated_at
        )
        ORDER BY pg_catalog.lower(b.name), b.id
      ),
      '[]'::jsonb
    ),
    'total_count', pg_catalog.count(*)
  )
  INTO v_result
  FROM (
    SELECT
      b.id,
      b.name,
      b.name_en,
      b.is_active,
      b.created_at,
      b.updated_at,
      pg_catalog.count(p.id)::integer AS products_count,
      pg_catalog.count(p.id) FILTER (WHERE p.status = 'active')::integer AS active_products_count
    FROM public.product_brands b
    LEFT JOIN public.products p
      ON p.brand_id = b.id
     AND p.organization_id = b.organization_id
    WHERE b.organization_id = v_org
      AND (p_include_inactive OR b.is_active = true)
    GROUP BY b.id
  ) b;

  RETURN COALESCE(v_result, pg_catalog.jsonb_build_object(
    'brands', '[]'::jsonb,
    'total_count', 0
  ));
END
$function$;

CREATE OR REPLACE FUNCTION public.save_admin_product_brand(
  p_brand_id uuid DEFAULT NULL,
  p_name text DEFAULT NULL,
  p_name_en text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_actor uuid := public.current_profile_id();
  v_org uuid := public.current_organization_id();
  v_name text := NULLIF(pg_catalog.btrim(p_name), '');
  v_name_en text := NULLIF(pg_catalog.btrim(p_name_en), '');
  v_brand_id uuid;
  v_old_value jsonb;
  v_new_value jsonb;
  v_action text;
  v_now timestamptz := pg_catalog.clock_timestamp();
BEGIN
  IF auth.uid() IS NULL OR v_actor IS NULL OR v_org IS NULL
     OR NOT EXISTS (
       SELECT 1
       FROM public.profiles p
       WHERE p.id = v_actor
         AND p.auth_user_id = auth.uid()
         AND p.organization_id = v_org
         AND p.is_active = true
     )
     OR NOT EXISTS (
       SELECT 1
       FROM public.organizations o
       WHERE o.id = v_org AND o.is_active = true
     )
     OR NOT EXISTS (
       SELECT 1
       FROM public.user_roles r
       WHERE r.profile_id = v_actor
         AND r.role IN ('admin', 'manager')
     ) THEN
    RAISE EXCEPTION USING ERRCODE = '42501',
      MESSAGE = 'active admin or manager profile required';
  END IF;

  IF v_name IS NULL OR pg_catalog.char_length(v_name) > 120
     OR (v_name_en IS NOT NULL AND pg_catalog.char_length(v_name_en) > 120) THEN
    RAISE EXCEPTION USING ERRCODE = '22023',
      MESSAGE = 'brand name is required and each name must be at most 120 characters';
  END IF;

  IF p_brand_id IS NULL THEN
    INSERT INTO public.product_brands (
      organization_id, name, name_en, is_active, created_by, created_at, updated_at
    ) VALUES (
      v_org, v_name, v_name_en, true, v_actor, v_now, v_now
    )
    RETURNING id INTO v_brand_id;
    v_action := 'catalog.product_brand_created';
  ELSE
    SELECT pg_catalog.jsonb_build_object(
      'id', b.id,
      'name', b.name,
      'name_en', b.name_en,
      'is_active', b.is_active
    )
    INTO v_old_value
    FROM public.product_brands b
    WHERE b.id = p_brand_id
      AND b.organization_id = v_org
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION USING ERRCODE = '42501',
        MESSAGE = 'brand is not available in the active organization';
    END IF;

    UPDATE public.product_brands b
       SET name = v_name,
           name_en = v_name_en,
           updated_at = v_now
     WHERE b.id = p_brand_id
       AND b.organization_id = v_org
    RETURNING b.id INTO v_brand_id;
    v_action := 'catalog.product_brand_updated';
  END IF;

  SELECT pg_catalog.jsonb_build_object(
    'id', b.id,
    'name', b.name,
    'name_en', b.name_en,
    'is_active', b.is_active
  )
  INTO v_new_value
  FROM public.product_brands b
  WHERE b.id = v_brand_id
    AND b.organization_id = v_org;

  INSERT INTO public.audit_logs (
    organization_id, actor_id, action, entity_type, entity_id, old_value, new_value
  ) VALUES (
    v_org, v_actor, v_action, 'product_brand', v_brand_id, v_old_value, v_new_value
  );

  RETURN pg_catalog.jsonb_build_object(
    'brand', v_new_value,
    'created', p_brand_id IS NULL
  );
EXCEPTION
  WHEN unique_violation THEN
    RAISE EXCEPTION USING ERRCODE = '23505',
      MESSAGE = 'brand name already exists in this organization';
END
$function$;

CREATE OR REPLACE FUNCTION public.set_admin_product_brand_active(
  p_brand_id uuid,
  p_is_active boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_actor uuid := public.current_profile_id();
  v_org uuid := public.current_organization_id();
  v_old_value jsonb;
  v_new_value jsonb;
  v_now timestamptz := pg_catalog.clock_timestamp();
BEGIN
  IF auth.uid() IS NULL OR v_actor IS NULL OR v_org IS NULL
     OR p_brand_id IS NULL OR p_is_active IS NULL
     OR NOT EXISTS (
       SELECT 1
       FROM public.profiles p
       WHERE p.id = v_actor
         AND p.auth_user_id = auth.uid()
         AND p.organization_id = v_org
         AND p.is_active = true
     )
     OR NOT EXISTS (
       SELECT 1
       FROM public.organizations o
       WHERE o.id = v_org AND o.is_active = true
     )
     OR NOT EXISTS (
       SELECT 1
       FROM public.user_roles r
       WHERE r.profile_id = v_actor
         AND r.role IN ('admin', 'manager')
     ) THEN
    RAISE EXCEPTION USING ERRCODE = '42501',
      MESSAGE = 'active admin or manager profile required';
  END IF;

  SELECT pg_catalog.jsonb_build_object(
    'id', b.id,
    'name', b.name,
    'name_en', b.name_en,
    'is_active', b.is_active
  )
  INTO v_old_value
  FROM public.product_brands b
  WHERE b.id = p_brand_id
    AND b.organization_id = v_org
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION USING ERRCODE = '42501',
      MESSAGE = 'brand is not available in the active organization';
  END IF;

  IF NOT p_is_active AND EXISTS (
    SELECT 1
    FROM public.products p
    WHERE p.brand_id = p_brand_id
      AND p.organization_id = v_org
  ) THEN
    RAISE EXCEPTION USING ERRCODE = '23514',
      MESSAGE = 'brand cannot be disabled while products still reference it';
  END IF;

  UPDATE public.product_brands b
     SET is_active = p_is_active,
         updated_at = v_now
   WHERE b.id = p_brand_id
     AND b.organization_id = v_org;

  SELECT pg_catalog.jsonb_build_object(
    'id', b.id,
    'name', b.name,
    'name_en', b.name_en,
    'is_active', b.is_active
  )
  INTO v_new_value
  FROM public.product_brands b
  WHERE b.id = p_brand_id
    AND b.organization_id = v_org;

  INSERT INTO public.audit_logs (
    organization_id, actor_id, action, entity_type, entity_id, old_value, new_value
  ) VALUES (
    v_org, v_actor,
    CASE WHEN p_is_active
      THEN 'catalog.product_brand_activated'
      ELSE 'catalog.product_brand_deactivated'
    END,
    'product_brand', p_brand_id, v_old_value, v_new_value
  );

  RETURN pg_catalog.jsonb_build_object('brand', v_new_value);
END
$function$;

REVOKE ALL ON FUNCTION public.list_admin_product_brands(boolean)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.save_admin_product_brand(uuid, text, text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_admin_product_brand_active(uuid, boolean)
  FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.list_admin_product_brands(boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.save_admin_product_brand(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_admin_product_brand_active(uuid, boolean) TO authenticated;

COMMENT ON FUNCTION public.list_admin_product_brands(boolean) IS
  'Tenant-scoped admin/manager product brand list and non-financial product counts. Direct table access remains revoked.';
COMMENT ON FUNCTION public.save_admin_product_brand(uuid, text, text) IS
  'Creates or renames a tenant product brand with manager/admin checks and immutable audit evidence.';
COMMENT ON FUNCTION public.set_admin_product_brand_active(uuid, boolean) IS
  'Activates a tenant product brand or deactivates it only when no product references it.';

COMMIT;
