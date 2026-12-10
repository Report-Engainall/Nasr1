-- Owner-authorized, audited role changes for an existing customer-company member.
-- The customer row lock serializes this command with membership revocation and other owner operations.
BEGIN;

CREATE OR REPLACE FUNCTION public.update_customer_company_member_role(
  p_profile_id uuid,
  p_member_role text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_owner_profile_id uuid := public.current_profile_id();
  v_customer_id uuid;
  v_organization_id uuid;
  v_new_role text := pg_catalog.lower(pg_catalog.btrim(coalesce(p_member_role, '')));
  v_membership_id uuid;
  v_old_role text;
  v_updated_at timestamptz;
  v_changed boolean := false;
BEGIN
  IF auth.uid() IS NULL OR v_owner_profile_id IS NULL
     OR NOT EXISTS (
       SELECT 1
         FROM public.profiles p
        WHERE p.id = v_owner_profile_id
          AND p.auth_user_id = auth.uid()
          AND p.is_active = true
          AND p.organization_id = public.current_organization_id()
     ) THEN
    RAISE EXCEPTION USING ERRCODE = '42501',
      MESSAGE = 'يجب تسجيل الدخول بحساب مالك شركة نشط.';
  END IF;

  IF p_profile_id IS NULL OR p_profile_id = v_owner_profile_id THEN
    RAISE EXCEPTION USING ERRCODE = '22023',
      MESSAGE = 'لا يمكن تغيير دور مالك الشركة.';
  END IF;

  IF v_new_role NOT IN ('buyer', 'finance', 'viewer') THEN
    RAISE EXCEPTION USING ERRCODE = '22023',
      MESSAGE = 'الدور الجديد غير صالح. الأدوار المسموحة: المشتريات أو المحاسبة أو المشاهدة.';
  END IF;

  -- Customer ownership is derived from the authenticated profile; no customer or
  -- organization identifier is accepted from the caller.
  SELECT c.id, c.organization_id
    INTO v_customer_id, v_organization_id
    FROM public.customers c
    JOIN public.profiles owner_profile
      ON owner_profile.id = c.profile_id
     AND owner_profile.organization_id = c.organization_id
   WHERE owner_profile.id = v_owner_profile_id
     AND owner_profile.auth_user_id = auth.uid()
     AND owner_profile.is_active = true
     AND c.organization_id = public.current_organization_id()
     AND c.status = 'approved'
   ORDER BY c.created_at, c.id
   LIMIT 1
   FOR UPDATE OF c;

  IF v_customer_id IS NULL OR v_organization_id IS NULL THEN
    RAISE EXCEPTION USING ERRCODE = '42501',
      MESSAGE = 'تغيير أدوار أعضاء الشركة متاح لمالك حساب عميل معتمد فقط.';
  END IF;

  -- The target must still be an active customer identity in the same tenant.
  -- Staff and operational profiles can never be converted into company members.
  IF NOT EXISTS (
       SELECT 1
         FROM public.profiles target_profile
        WHERE target_profile.id = p_profile_id
          AND target_profile.organization_id = v_organization_id
          AND target_profile.is_active = true
          AND EXISTS (
            SELECT 1 FROM public.user_roles role_row
             WHERE role_row.profile_id = target_profile.id
               AND role_row.role = 'customer'
          )
          AND NOT EXISTS (
            SELECT 1 FROM public.user_roles role_row
             WHERE role_row.profile_id = target_profile.id
               AND role_row.role IN ('admin', 'manager', 'staff', 'accountant')
          )
     ) THEN
    RAISE EXCEPTION USING ERRCODE = '42501',
      MESSAGE = 'العضو غير موجود أو غير نشط أو لا يتبع حساب العملاء في هذه المؤسسة.';
  END IF;

  SELECT membership.id, membership.member_role
    INTO v_membership_id, v_old_role
    FROM public.customer_company_memberships membership
   WHERE membership.profile_id = p_profile_id
     AND membership.customer_id = v_customer_id
     AND membership.organization_id = v_organization_id
     AND membership.status = 'active'
   FOR UPDATE;

  IF v_membership_id IS NULL THEN
    RAISE EXCEPTION USING ERRCODE = '42501',
      MESSAGE = 'العضوية غير نشطة أو لا تتبع شركة الحساب الحالي.';
  END IF;

  -- A repeated request for the current role is an acknowledged no-op:
  -- no timestamp churn and no duplicate audit event.
  IF v_old_role = v_new_role THEN
    SELECT membership.updated_at
      INTO v_updated_at
      FROM public.customer_company_memberships membership
     WHERE membership.id = v_membership_id;
    RETURN pg_catalog.jsonb_build_object(
      'changed', false,
      'member_role', v_old_role,
      'updated_at', v_updated_at
    );
  END IF;

  UPDATE public.customer_company_memberships membership
     SET member_role = v_new_role,
         updated_at = pg_catalog.now()
   WHERE membership.id = v_membership_id
     AND membership.customer_id = v_customer_id
     AND membership.organization_id = v_organization_id
     AND membership.status = 'active'
  RETURNING membership.updated_at INTO v_updated_at;

  IF NOT FOUND THEN
    RAISE EXCEPTION USING ERRCODE = '40001',
      MESSAGE = 'تغيرت العضوية أثناء تنفيذ الطلب؛ حدّث البيانات ثم أعد المحاولة.';
  END IF;

  INSERT INTO public.audit_logs (
    organization_id, actor_id, action, entity_type, entity_id,
    old_value, new_value, created_at
  )
  VALUES (
    v_organization_id,
    v_owner_profile_id,
    'customer_company_member.role_changed',
    'customer_company_membership',
    v_membership_id,
    pg_catalog.jsonb_build_object(
      'member_profile_id', p_profile_id,
      'member_role', v_old_role
    ),
    pg_catalog.jsonb_build_object(
      'member_profile_id', p_profile_id,
      'member_role', v_new_role
    ),
    pg_catalog.now()
  );

  v_changed := true;
  RETURN pg_catalog.jsonb_build_object(
    'changed', v_changed,
    'member_role', v_new_role,
    'updated_at', v_updated_at
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.update_customer_company_member_role(uuid, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_customer_company_member_role(uuid, text)
  TO authenticated;

COMMENT ON FUNCTION public.update_customer_company_member_role(uuid, text) IS
  'Owner-only customer company member role update. Derives tenant and owner from auth.uid(), locks the owning customer and active membership, rejects cross-tenant/non-customer/inactive/owner targets, allows buyer/finance/viewer only, and writes before/after audit events.';

COMMIT;
