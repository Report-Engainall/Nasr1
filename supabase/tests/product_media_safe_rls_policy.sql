\set ON_ERROR_STOP on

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
  SELECT NULLIF(pg_catalog.current_setting('request.jwt.claim.sub', true), '')::uuid;
$function$;
GRANT USAGE ON SCHEMA auth TO anon, authenticated;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated;

CREATE TABLE public.organizations (
  id uuid PRIMARY KEY,
  is_active boolean NOT NULL
);
CREATE TABLE public.storefront_publication_config (
  singleton boolean PRIMARY KEY,
  organization_id uuid NOT NULL REFERENCES public.organizations(id),
  is_enabled boolean NOT NULL
);
CREATE TABLE public.products (
  id uuid PRIMARY KEY,
  organization_id uuid NOT NULL REFERENCES public.organizations(id),
  status text NOT NULL
);
CREATE TABLE public.product_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id),
  url text NOT NULL,
  alt_text text,
  sort_order integer NOT NULL DEFAULT 0,
  is_primary boolean NOT NULL DEFAULT false
);

CREATE OR REPLACE FUNCTION public.current_organization_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT NULLIF(pg_catalog.current_setting('request.jwt.claim.organization_id', true), '')::uuid;
$function$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT coalesce(pg_catalog.current_setting('request.jwt.claim.is_staff', true), 'false') = 'true';
$function$;

CREATE OR REPLACE FUNCTION public.public_storefront_organization_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT c.organization_id
  FROM public.storefront_publication_config AS c
  JOIN public.organizations AS o ON o.id = c.organization_id AND o.is_active
  WHERE c.singleton AND c.is_enabled
  LIMIT 1;
$function$;

CREATE OR REPLACE FUNCTION public.public_storefront_warehouse_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT NULL::uuid;
$function$;

REVOKE ALL ON FUNCTION public.public_storefront_organization_id() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.public_storefront_warehouse_id() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.current_organization_id() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.is_staff() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.current_organization_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_staff() TO authenticated;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.products, public.product_media TO anon, authenticated;

ALTER TABLE public.product_media ENABLE ROW LEVEL SECURITY;

-- Reproduce the deployed policy shape that fails: the restrictive anon policy
-- calls an internal resolver whose EXECUTE privilege is deliberately revoked.
CREATE POLICY product_media_tenant_read
  ON public.product_media
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.products AS p
      WHERE p.id = product_media.product_id
        AND (
          (
            p.organization_id = public.public_storefront_organization_id()
            AND p.status = 'active'
          )
          OR (
            auth.uid() IS NOT NULL
            AND p.organization_id = public.current_organization_id()
            AND public.is_staff()
          )
        )
    )
  );

CREATE POLICY public_storefront_scope_product_media
  ON public.product_media
  AS RESTRICTIVE
  FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1
      FROM public.products AS p
      WHERE p.id = product_media.product_id
        AND p.organization_id = public.public_storefront_organization_id()
    )
  );

CREATE POLICY tenant_relation_scope_product_media
  ON public.product_media
  AS RESTRICTIVE
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.products AS parent_row
      WHERE parent_row.id = product_media.product_id
        AND parent_row.organization_id = public.current_organization_id()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.products AS parent_row
      WHERE parent_row.id = product_media.product_id
        AND parent_row.organization_id = public.current_organization_id()
    )
  );

INSERT INTO public.organizations(id, is_active) VALUES
  ('00000000-0000-4000-8000-000000000001', true),
  ('00000000-0000-4000-8000-000000000002', true),
  ('00000000-0000-4000-8000-000000000003', false);

INSERT INTO public.storefront_publication_config(singleton, organization_id, is_enabled)
VALUES (true, '00000000-0000-4000-8000-000000000001', true);

INSERT INTO public.products(id, organization_id, status) VALUES
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'active'),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', 'draft'),
  ('10000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000002', 'active'),
  ('10000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000002', 'draft');

INSERT INTO public.product_media(product_id, url) VALUES
  ('10000000-0000-4000-8000-000000000001', 'https://cdn.example.test/public-a.webp'),
  ('10000000-0000-4000-8000-000000000002', 'https://cdn.example.test/draft-a.webp'),
  ('10000000-0000-4000-8000-000000000003', 'https://cdn.example.test/public-b.webp'),
  ('10000000-0000-4000-8000-000000000004', 'https://cdn.example.test/draft-b.webp');

-- Apply the original narrow-helper migration, then harden the helper into a private schema.
\ir ../migrations/20261231233902_product_media_safe_rls_policy.sql
\ir ../migrations/20270101030000_product_media_private_rls_helper.sql

DO $privileges$
BEGIN
  IF pg_catalog.to_regprocedure('private.can_read_product_media(uuid)') IS NULL
     OR pg_catalog.has_schema_privilege('anon', 'private', 'USAGE') IS NOT TRUE
     OR pg_catalog.has_schema_privilege('authenticated', 'private', 'USAGE') IS NOT TRUE
     OR pg_catalog.has_function_privilege('anon', 'private.can_read_product_media(uuid)'::regprocedure, 'EXECUTE') IS NOT TRUE
     OR pg_catalog.has_function_privilege('authenticated', 'private.can_read_product_media(uuid)'::regprocedure, 'EXECUTE') IS NOT TRUE THEN
    RAISE EXCEPTION 'browser roles cannot evaluate the private boolean-only media helper';
  END IF;
  IF pg_catalog.to_regprocedure('public.can_read_product_media(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'product-media helper must not remain exposed in public';
  END IF;
  IF pg_catalog.has_function_privilege('anon', 'public.public_storefront_organization_id()'::regprocedure, 'EXECUTE')
     OR pg_catalog.has_function_privilege('authenticated', 'public.public_storefront_organization_id()'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'internal storefront resolver privilege was broadened';
  END IF;
END
$privileges$;

-- Anonymous visitors can see only active images from the enabled public shop.
SELECT pg_catalog.set_config('request.jwt.claim.sub', '', false);
SELECT pg_catalog.set_config('request.jwt.claim.organization_id', '', false);
SELECT pg_catalog.set_config('request.jwt.claim.is_staff', 'false', false);
SET ROLE anon;
DO $anonymous_public$
DECLARE v_count integer;
BEGIN
  SELECT count(*) INTO v_count FROM public.product_media;
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'anonymous storefront should see exactly one active published product image, saw %', v_count;
  END IF;
END
$anonymous_public$;
RESET ROLE;

-- A disabled storefront denies all anonymous product-media reads.
UPDATE public.storefront_publication_config SET is_enabled = false WHERE singleton;
SET ROLE anon;
DO $anonymous_disabled$
DECLARE v_count integer;
BEGIN
  SELECT count(*) INTO v_count FROM public.product_media;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'disabled storefront must expose no product-media rows, saw %', v_count;
  END IF;
END
$anonymous_disabled$;
RESET ROLE;
UPDATE public.storefront_publication_config SET is_enabled = true WHERE singleton;

-- A customer in the published tenant sees its public active image, not draft media.
SELECT pg_catalog.set_config('request.jwt.claim.sub', '20000000-0000-4000-8000-000000000001', false);
SELECT pg_catalog.set_config('request.jwt.claim.organization_id', '00000000-0000-4000-8000-000000000001', false);
SELECT pg_catalog.set_config('request.jwt.claim.is_staff', 'false', false);
SET ROLE authenticated;
DO $customer_same_tenant$
DECLARE v_count integer;
BEGIN
  SELECT count(*) INTO v_count FROM public.product_media;
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'customer should see only active published media in its own tenant, saw %', v_count;
  END IF;
END
$customer_same_tenant$;
RESET ROLE;

-- Staff can see active and draft product media only within their selected tenant.
SELECT pg_catalog.set_config('request.jwt.claim.sub', '20000000-0000-4000-8000-000000000002', false);
SELECT pg_catalog.set_config('request.jwt.claim.organization_id', '00000000-0000-4000-8000-000000000002', false);
SELECT pg_catalog.set_config('request.jwt.claim.is_staff', 'true', false);
SET ROLE authenticated;
DO $staff_same_tenant$
DECLARE v_count integer;
BEGIN
  SELECT count(*) INTO v_count FROM public.product_media;
  IF v_count <> 2 THEN
    RAISE EXCEPTION 'staff should see both rows in its own tenant and no foreign rows, saw %', v_count;
  END IF;
END
$staff_same_tenant$;
RESET ROLE;

-- A customer in another tenant cannot read the public tenant's or staff draft media.
SELECT pg_catalog.set_config('request.jwt.claim.sub', '20000000-0000-4000-8000-000000000003', false);
SELECT pg_catalog.set_config('request.jwt.claim.organization_id', '00000000-0000-4000-8000-000000000002', false);
SELECT pg_catalog.set_config('request.jwt.claim.is_staff', 'false', false);
SET ROLE authenticated;
DO $foreign_customer$
DECLARE v_count integer;
BEGIN
  SELECT count(*) INTO v_count FROM public.product_media;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'customer from another tenant must not read foreign media, saw %', v_count;
  END IF;
END
$foreign_customer$;
RESET ROLE;

