-- Keep product snapshot deduplication tied to successful application, not merely
-- seeing an item code. A malformed first row must not suppress a later valid row.
-- A replay is accepted only with the original snapshot-scoped idempotency key.
BEGIN;

DO $patch_admin_import_snapshot_application$
DECLARE
  v_signature regprocedure := pg_catalog.to_regprocedure(
    'public.apply_admin_import_snapshot(uuid,text,text)'
  );
  v_before text;
  v_after text;
  v_old_seen_block text :=
    '      v_seen_codes := pg_catalog.array_append(v_seen_codes, v_code);'
    || pg_catalog.chr(10) || pg_catalog.chr(10)
    || '      v_category_id := null;';
  v_new_seen_block text :=
    '      v_category_id := null;';
  v_old_prior_block text :=
    '  if found then' || pg_catalog.chr(10)
    || '    return v_prior.result || pg_catalog.jsonb_build_object(''idempotent_replay'', true);'
    || pg_catalog.chr(10)
    || '  end if;';
  v_new_prior_block text :=
    '  if found then' || pg_catalog.chr(10)
    || '    if v_prior.idempotency_key is distinct from p_idempotency_key then'
    || pg_catalog.chr(10)
    || '      raise exception using errcode = ''22023'', message = ''this snapshot was already applied; create a new snapshot version to retry'';'
    || pg_catalog.chr(10)
    || '    end if;'
    || pg_catalog.chr(10)
    || '    return v_prior.result || pg_catalog.jsonb_build_object(''idempotent_replay'', true);'
    || pg_catalog.chr(10)
    || '  end if;';
  v_old_product_success text :=
    '        v_product_result := public.save_admin_catalog_product(null, v_payload);'
    || pg_catalog.chr(10)
    || '        v_created := v_created + 1;';
  v_new_product_success text :=
    '        v_product_result := public.save_admin_catalog_product(null, v_payload);'
    || pg_catalog.chr(10)
    || '        v_created := v_created + 1;'
    || pg_catalog.chr(10)
    || '        v_seen_codes := pg_catalog.array_append(v_seen_codes, v_code);';
  v_premature_seen_block text :=
    '      v_seen_codes := pg_catalog.array_append(v_seen_codes, v_code);'
    || pg_catalog.chr(10) || pg_catalog.chr(10)
    || '      v_category_id := null;';
BEGIN
  IF v_signature IS NULL THEN
    RAISE EXCEPTION 'apply_admin_import_snapshot(uuid,text,text) is required before the row/replay guard patch';
  END IF;

  v_before := pg_catalog.pg_get_functiondef(v_signature);
  v_after := v_before;

  IF pg_catalog.strpos(v_after,v_new_seen_block) = 0
     OR pg_catalog.strpos(v_after,v_new_prior_block) = 0
     OR pg_catalog.strpos(v_after,v_new_product_success) = 0 THEN
    IF pg_catalog.strpos(v_after,v_old_seen_block) = 0 THEN
      RAISE EXCEPTION 'product snapshot seen-code anchor is missing';
    END IF;
    v_after := pg_catalog.replace(v_after,v_old_seen_block,v_new_seen_block);

    IF pg_catalog.strpos(v_after,v_new_prior_block) = 0 THEN
      IF pg_catalog.strpos(v_after,v_old_prior_block) = 0 THEN
        RAISE EXCEPTION 'snapshot idempotent replay anchor is missing';
      END IF;
      v_after := pg_catalog.replace(v_after,v_old_prior_block,v_new_prior_block);
    END IF;

    IF pg_catalog.strpos(v_after,v_new_product_success) = 0 THEN
      IF pg_catalog.strpos(v_after,v_old_product_success) = 0 THEN
        RAISE EXCEPTION 'successful product creation anchor is missing';
      END IF;
      v_after := pg_catalog.replace(v_after,v_old_product_success,v_new_product_success);
    END IF;
  END IF;

  IF pg_catalog.strpos(v_after,v_premature_seen_block) > 0
     OR pg_catalog.strpos(v_after,v_new_prior_block) = 0
     OR pg_catalog.strpos(v_after,v_new_product_success) = 0 THEN
    RAISE EXCEPTION 'admin import row/replay guards were not fully installed';
  END IF;

  IF v_after IS DISTINCT FROM v_before THEN
    EXECUTE v_after;
  END IF;
END
$patch_admin_import_snapshot_application$;

COMMENT ON FUNCTION public.apply_admin_import_snapshot(uuid,text,text) IS
  'Tenant-scoped, source-kind-bound, idempotent Onyx snapshot application. Product row identity is reserved only after canonical product creation succeeds; incomplete-price and failed rows cannot suppress a later valid duplicate. Snapshot replay requires the original idempotency key. Missing price tiers remain withheld and are never coerced to zero.';

COMMIT;
