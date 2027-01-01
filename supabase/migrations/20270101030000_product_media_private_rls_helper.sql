-- Keep the RLS-only product-media helper outside PostgREST's exposed public schema.
-- The helper remains callable by the database roles evaluating RLS, but is not a public RPC.
BEGIN;

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO anon, authenticated;

CREATE OR REPLACE FUNCTION private.can_read_product_media(p_product_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.products AS p
    WHERE p.id = p_product_id
      AND (
        (
          p.status = 'active'
          AND p.organization_id = (
            SELECT c.organization_id
            FROM public.storefront_publication_config AS c
            JOIN public.organizations AS org
              ON org.id = c.organization_id
             AND org.is_active = true
            WHERE c.singleton = true
              AND c.is_enabled = true
            LIMIT 1
          )
        )
        OR (
          auth.uid() IS NOT NULL
          AND p.organization_id = public.current_organization_id()
          AND public.is_staff()
        )
      )
  );
$function$;

REVOKE ALL ON FUNCTION private.can_read_product_media(uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.can_read_product_media(uuid)
  TO anon, authenticated;

DROP POLICY IF EXISTS product_media_tenant_read ON public.product_media;
CREATE POLICY product_media_tenant_read
  ON public.product_media
  FOR SELECT
  TO anon, authenticated
  USING (private.can_read_product_media(product_id));

DROP POLICY IF EXISTS public_storefront_scope_product_media ON public.product_media;
CREATE POLICY public_storefront_scope_product_media
  ON public.product_media
  AS RESTRICTIVE
  FOR SELECT
  TO anon
  USING (private.can_read_product_media(product_id));

DROP FUNCTION IF EXISTS public.can_read_product_media(uuid);

COMMENT ON FUNCTION private.can_read_product_media(uuid) IS
  'Internal boolean-only RLS helper for published storefront media and same-tenant staff media. Kept outside exposed API schemas; never returns tenant or warehouse identifiers.';

COMMENT ON POLICY product_media_tenant_read ON public.product_media IS
  'Permissive product-media read policy evaluated through the internal private-schema helper.';

COMMENT ON POLICY public_storefront_scope_product_media ON public.product_media IS
  'Restrictive anonymous storefront scope evaluated through the internal private-schema helper.';

DO $assertions$
DECLARE
  v_security_definer boolean;
  v_search_path_locked boolean;
  v_policy_qual text;
  v_policy_permissive text;
BEGIN
  SELECT p.prosecdef,
         coalesce(p.proconfig, ARRAY[]::text[]) @> ARRAY['search_path=""']::text[]
    INTO v_security_definer, v_search_path_locked
  FROM pg_catalog.pg_proc AS p
  WHERE p.oid = 'private.can_read_product_media(uuid)'::pg_catalog.regprocedure;

  IF v_security_definer IS DISTINCT FROM true OR v_search_path_locked IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'private.can_read_product_media must be SECURITY DEFINER with an empty search_path';
  END IF;

  IF pg_catalog.has_schema_privilege('anon', 'private', 'USAGE') IS NOT TRUE
     OR pg_catalog.has_schema_privilege('authenticated', 'private', 'USAGE') IS NOT TRUE
     OR NOT pg_catalog.has_function_privilege('anon', 'private.can_read_product_media(uuid)'::regprocedure, 'EXECUTE')
     OR NOT pg_catalog.has_function_privilege('authenticated', 'private.can_read_product_media(uuid)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'RLS browser roles must be able to evaluate the private helper';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_catalog.pg_proc AS proc
    CROSS JOIN LATERAL pg_catalog.aclexplode(
      coalesce(proc.proacl, pg_catalog.acldefault('f', proc.proowner))
    ) AS acl
    WHERE proc.oid = 'private.can_read_product_media(uuid)'::pg_catalog.regprocedure
      AND acl.grantee = 0
      AND acl.privilege_type = 'EXECUTE'
  ) THEN
    RAISE EXCEPTION 'private helper must not be executable through PUBLIC';
  END IF;

  IF pg_catalog.to_regprocedure('public.can_read_product_media(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'public RPC helper must be removed after policy migration';
  END IF;

  SELECT pol.qual, pol.permissive
    INTO v_policy_qual, v_policy_permissive
  FROM pg_catalog.pg_policies AS pol
  WHERE pol.schemaname = 'public'
    AND pol.tablename = 'product_media'
    AND pol.policyname = 'product_media_tenant_read';

  IF v_policy_qual IS NULL
     OR pg_catalog.strpos(v_policy_qual, 'private.can_read_product_media') = 0
     OR v_policy_permissive IS DISTINCT FROM 'PERMISSIVE' THEN
    RAISE EXCEPTION 'product_media_tenant_read must call the private helper and remain permissive';
  END IF;

  SELECT pol.qual, pol.permissive
    INTO v_policy_qual, v_policy_permissive
  FROM pg_catalog.pg_policies AS pol
  WHERE pol.schemaname = 'public'
    AND pol.tablename = 'product_media'
    AND pol.policyname = 'public_storefront_scope_product_media';

  IF v_policy_qual IS NULL
     OR pg_catalog.strpos(v_policy_qual, 'private.can_read_product_media') = 0
     OR v_policy_permissive IS DISTINCT FROM 'RESTRICTIVE' THEN
    RAISE EXCEPTION 'anonymous storefront policy must call the private helper and remain restrictive';
  END IF;

  IF pg_catalog.strpos(v_policy_qual, 'public_storefront_organization_id') > 0
     OR pg_catalog.strpos(v_policy_qual, 'public.can_read_product_media') > 0 THEN
    RAISE EXCEPTION 'anonymous media policy must not call an exposed or revoked resolver';
  END IF;
END
$assertions$;

COMMIT;
