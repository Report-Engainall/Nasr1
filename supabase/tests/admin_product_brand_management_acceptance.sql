\set ON_ERROR_STOP on

-- Isolated PostgreSQL 17 acceptance fixture for the brand RPC migration.
DO $roles$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = 'anon') THEN
    CREATE ROLE anon NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = 'authenticated') THEN
    CREATE ROLE authenticated NOLOGIN;
  END IF;
END
$roles$;

CREATE SCHEMA IF NOT EXISTS auth;
CREATE OR REPLACE FUNCTION auth.uid()
RETURNS uuid
LANGUAGE sql
STABLE
AS $function$
  SELECT NULLIF(pg_catalog.current_setting('request.jwt.claim.sub', true), '')::uuid
$function$;

CREATE OR REPLACE FUNCTION public.current_profile_id()
RETURNS uuid
LANGUAGE sql
STABLE
AS $function$
  SELECT NULLIF(pg_catalog.current_setting('app.test_profile_id', true), '')::uuid
$function$;

CREATE OR REPLACE FUNCTION public.current_organization_id()
RETURNS uuid
LANGUAGE sql
STABLE
AS $function$
  SELECT NULLIF(pg_catalog.current_setting('app.test_organization_id', true), '')::uuid
$function$;

CREATE TABLE public.organizations (
  id uuid PRIMARY KEY,
  is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY,
  auth_user_id uuid NOT NULL,
  organization_id uuid NOT NULL REFERENCES public.organizations(id),
  is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE public.user_roles (
  profile_id uuid NOT NULL REFERENCES public.profiles(id),
  role text NOT NULL,
  PRIMARY KEY (profile_id, role)
);
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid,
  actor_id uuid,
  action text NOT NULL,
  entity_type text,
  entity_id uuid,
  old_value jsonb,
  new_value jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.product_brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 120),
  name_en text CHECK (name_en IS NULL OR length(btrim(name_en)) <= 120),
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, organization_id)
);
CREATE UNIQUE INDEX product_brands_org_name_uidx
  ON public.product_brands (organization_id, lower(btrim(name)));
CREATE TABLE public.products (
  id uuid PRIMARY KEY,
  organization_id uuid NOT NULL REFERENCES public.organizations(id),
  brand_id uuid,
  status text NOT NULL,
  UNIQUE (id, organization_id),
  FOREIGN KEY (brand_id, organization_id)
    REFERENCES public.product_brands(id, organization_id)
    ON DELETE RESTRICT
);
ALTER TABLE public.product_brands ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.product_brands FROM PUBLIC, anon, authenticated;

INSERT INTO public.organizations (id,is_active) VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',true),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',true);
INSERT INTO public.profiles (id,auth_user_id,organization_id,is_active) VALUES
  ('a1000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',true),
  ('a1000000-0000-4000-8000-000000000002','a2000000-0000-4000-8000-000000000002','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',true),
  ('a1000000-0000-4000-8000-000000000003','a2000000-0000-4000-8000-000000000003','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',true),
  ('a1000000-0000-4000-8000-000000000004','a2000000-0000-4000-8000-000000000004','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',true),
  ('b1000000-0000-4000-8000-000000000001','b2000000-0000-4000-8000-000000000001','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',true);
INSERT INTO public.user_roles (profile_id,role) VALUES
  ('a1000000-0000-4000-8000-000000000001','admin'),
  ('a1000000-0000-4000-8000-000000000002','manager'),
  ('a1000000-0000-4000-8000-000000000003','staff'),
  ('a1000000-0000-4000-8000-000000000004','customer'),
  ('b1000000-0000-4000-8000-000000000001','admin');

\ir ../migrations/20261231010000_admin_product_brand_management.sql

DO $acceptance$
DECLARE
  v_brand_a uuid;
  v_brand_b uuid;
  v_result jsonb;
  v_brand_count integer;
  v_product_count integer;
  v_name text;
  v_audit_count integer;
BEGIN
  IF NOT pg_catalog.has_function_privilege('authenticated',
       'public.list_admin_product_brands(boolean)', 'EXECUTE')
     OR NOT pg_catalog.has_function_privilege('authenticated',
       'public.save_admin_product_brand(uuid,text,text)', 'EXECUTE')
     OR NOT pg_catalog.has_function_privilege('authenticated',
       'public.set_admin_product_brand_active(uuid,boolean)', 'EXECUTE') THEN
    RAISE EXCEPTION 'authenticated admin RPC execute grants are missing';
  END IF;
  IF pg_catalog.has_function_privilege('anon',
       'public.list_admin_product_brands(boolean)', 'EXECUTE')
     OR pg_catalog.has_function_privilege('anon',
       'public.save_admin_product_brand(uuid,text,text)', 'EXECUTE')
     OR pg_catalog.has_function_privilege('anon',
       'public.set_admin_product_brand_active(uuid,boolean)', 'EXECUTE') THEN
    RAISE EXCEPTION 'anonymous RPC execution must remain denied';
  END IF;
  IF pg_catalog.has_table_privilege('authenticated','public.product_brands','SELECT')
     OR pg_catalog.has_table_privilege('authenticated','public.product_brands','INSERT')
     OR pg_catalog.has_table_privilege('anon','public.product_brands','SELECT') THEN
    RAISE EXCEPTION 'direct product_brands table privileges must remain revoked';
  END IF;
  IF NOT (SELECT c.relrowsecurity
          FROM pg_catalog.pg_class c
          WHERE c.oid = 'public.product_brands'::regclass) THEN
    RAISE EXCEPTION 'product_brands row level security must remain enabled';
  END IF;

  PERFORM pg_catalog.set_config('request.jwt.claim.sub','a2000000-0000-4000-8000-000000000001',false);
  PERFORM pg_catalog.set_config('app.test_profile_id','a1000000-0000-4000-8000-000000000001',false);
  PERFORM pg_catalog.set_config('app.test_organization_id','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',false);

  v_result := public.save_admin_product_brand(NULL,'  الأصيل  ',' Al Aseel ');
  v_brand_a := (v_result->'brand'->>'id')::uuid;
  IF v_result->'brand'->>'name' <> 'الأصيل'
     OR v_result->'brand'->>'name_en' <> 'Al Aseel'
     OR (v_result->>'created')::boolean IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'brand create did not normalize and confirm the saved values';
  END IF;

  INSERT INTO public.products (id,organization_id,brand_id,status) VALUES
    ('a3000000-0000-4000-8000-000000000001','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',v_brand_a,'active');

  v_result := public.list_admin_product_brands(true);
  v_brand_count := pg_catalog.jsonb_array_length(v_result->'brands');
  v_product_count := (v_result->'brands'->0->>'products_count')::integer;
  IF v_brand_count <> 1 OR v_product_count <> 1
     OR (v_result->>'total_count')::integer <> 1 THEN
    RAISE EXCEPTION 'tenant A brand list/count projection is incorrect';
  END IF;

  v_result := public.save_admin_product_brand(v_brand_a,'الأصيل التجاري','Al Aseel Trading');
  IF v_result->'brand'->>'name' <> 'الأصيل التجاري'
     OR v_result->'brand'->>'name_en' <> 'Al Aseel Trading'
     OR (v_result->>'created')::boolean IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'existing brand update was not confirmed';
  END IF;

  BEGIN
    PERFORM public.save_admin_product_brand(NULL,' الأصيل التجاري ','Duplicate');
    RAISE EXCEPTION 'expected duplicate normalized brand name rejection';
  EXCEPTION WHEN SQLSTATE '23505' THEN
    NULL;
  END;

  BEGIN
    PERFORM public.save_admin_product_brand(NULL,'   ','Invalid');
    RAISE EXCEPTION 'expected blank brand name rejection';
  EXCEPTION WHEN SQLSTATE '22023' THEN
    NULL;
  END;

  PERFORM pg_catalog.set_config('request.jwt.claim.sub','a2000000-0000-4000-8000-000000000002',false);
  PERFORM pg_catalog.set_config('app.test_profile_id','a1000000-0000-4000-8000-000000000002',false);
  v_result := public.save_admin_product_brand(NULL,'علامة المدير','Manager Brand');
  IF v_result->'brand'->>'name' <> 'علامة المدير'
     OR (v_result->>'created')::boolean IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'manager brand creation was not accepted';
  END IF;

  PERFORM pg_catalog.set_config('request.jwt.claim.sub','a2000000-0000-4000-8000-000000000003',false);
  PERFORM pg_catalog.set_config('app.test_profile_id','a1000000-0000-4000-8000-000000000003',false);
  BEGIN
    PERFORM public.list_admin_product_brands(true);
    RAISE EXCEPTION 'expected staff brand read denial';
  EXCEPTION WHEN SQLSTATE '42501' THEN
    NULL;
  END;

  PERFORM pg_catalog.set_config('request.jwt.claim.sub','a2000000-0000-4000-8000-000000000004',false);
  PERFORM pg_catalog.set_config('app.test_profile_id','a1000000-0000-4000-8000-000000000004',false);
  BEGIN
    PERFORM public.save_admin_product_brand(NULL,'محاولة عميل',NULL);
    RAISE EXCEPTION 'expected customer brand write denial';
  EXCEPTION WHEN SQLSTATE '42501' THEN
    NULL;
  END;

  PERFORM pg_catalog.set_config('request.jwt.claim.sub','b2000000-0000-4000-8000-000000000001',false);
  PERFORM pg_catalog.set_config('app.test_profile_id','b1000000-0000-4000-8000-000000000001',false);
  PERFORM pg_catalog.set_config('app.test_organization_id','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',false);
  v_result := public.save_admin_product_brand(NULL,'علامة المؤسسة الأخرى',NULL);
  v_brand_b := (v_result->'brand'->>'id')::uuid;
  INSERT INTO public.products (id,organization_id,brand_id,status) VALUES
    ('b3000000-0000-4000-8000-000000000001','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',v_brand_b,'active');

  PERFORM pg_catalog.set_config('request.jwt.claim.sub','a2000000-0000-4000-8000-000000000001',false);
  PERFORM pg_catalog.set_config('app.test_profile_id','a1000000-0000-4000-8000-000000000001',false);
  PERFORM pg_catalog.set_config('app.test_organization_id','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',false);
  BEGIN
    PERFORM public.save_admin_product_brand(v_brand_b,'محاولة ربط عابر للمؤسسات',NULL);
    RAISE EXCEPTION 'expected cross-tenant brand update denial';
  EXCEPTION WHEN SQLSTATE '42501' THEN
    NULL;
  END;
  v_result := public.list_admin_product_brands(true);
  IF pg_catalog.jsonb_array_length(v_result->'brands') <> 2 THEN
    RAISE EXCEPTION 'tenant A list exposed another organization brand or omitted its own manager-created brand';
  END IF;

  BEGIN
    PERFORM public.set_admin_product_brand_active(v_brand_a,false);
    RAISE EXCEPTION 'expected linked brand deactivation denial';
  EXCEPTION WHEN SQLSTATE '23514' THEN
    NULL;
  END;

  PERFORM pg_catalog.set_config('request.jwt.claim.sub','b2000000-0000-4000-8000-000000000001',false);
  PERFORM pg_catalog.set_config('app.test_profile_id','b1000000-0000-4000-8000-000000000001',false);
  PERFORM pg_catalog.set_config('app.test_organization_id','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',false);
  BEGIN
    PERFORM public.set_admin_product_brand_active(v_brand_b,false);
    RAISE EXCEPTION 'expected linked brand deactivation denial for tenant B';
  EXCEPTION WHEN SQLSTATE '23514' THEN
    NULL;
  END;
  DELETE FROM public.products
  WHERE id = 'b3000000-0000-4000-8000-000000000001';
  PERFORM public.set_admin_product_brand_active(v_brand_b,false);
  v_result := public.list_admin_product_brands(true);
  IF (v_result->'brands'->0->>'is_active')::boolean IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'unlinked brand was not deactivated';
  END IF;
  PERFORM public.set_admin_product_brand_active(v_brand_b,true);
  v_result := public.list_admin_product_brands(false);
  IF pg_catalog.jsonb_array_length(v_result->'brands') <> 1 THEN
    RAISE EXCEPTION 'active-only brand list did not filter inactive records';
  END IF;

  SELECT pg_catalog.count(*)::integer INTO v_audit_count
  FROM public.audit_logs
  WHERE entity_type = 'product_brand';
  IF v_audit_count < 6 THEN
    RAISE EXCEPTION 'brand mutations were not recorded in the audit log';
  END IF;
END
$acceptance$;

SELECT 'PASS: tenant-scoped product brand RPCs, roles, direct-table ACL, audit, duplicate, and linked-deactivation guards' AS result;
