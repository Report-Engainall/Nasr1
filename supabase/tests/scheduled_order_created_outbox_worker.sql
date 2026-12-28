-- Production-safe acceptance for the scheduled outbox worker definition.
DO $test$
DECLARE
  v_prosecdef boolean;
  v_proconfig text[];
  v_job_count integer;
BEGIN
  SELECT p.prosecdef, p.proconfig
    INTO v_prosecdef, v_proconfig
    FROM pg_catalog.pg_proc p
    JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
   WHERE n.nspname = 'public'
     AND p.proname = 'run_recent_order_created_outbox_events'
     AND pg_catalog.pg_get_function_identity_arguments(p.oid) = '';

  IF NOT FOUND OR v_prosecdef IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'scheduled outbox worker must exist and use SECURITY DEFINER';
  END IF;

  IF NOT coalesce(v_proconfig @> ARRAY['search_path=""'], false) THEN
    RAISE EXCEPTION 'scheduled outbox worker must pin an empty search_path';
  END IF;

  IF pg_catalog.has_function_privilege('anon', 'public.run_recent_order_created_outbox_events()', 'EXECUTE')
     OR pg_catalog.has_function_privilege('authenticated', 'public.run_recent_order_created_outbox_events()', 'EXECUTE') THEN
    RAISE EXCEPTION 'scheduled outbox worker must not be callable by anon or authenticated';
  END IF;

  IF NOT pg_catalog.has_schema_privilege('postgres', 'cron', 'USAGE')
     OR NOT pg_catalog.has_table_privilege('postgres', 'cron.job', 'SELECT') THEN
    RAISE EXCEPTION 'postgres must retain scheduler access to cron metadata';
  END IF;

  SELECT pg_catalog.count(*)::integer
    INTO v_job_count
    FROM cron.job
   WHERE jobname = 'aghbari-order-created-outbox'
     AND schedule = '* * * * *'
     AND command = 'SELECT public.run_recent_order_created_outbox_events();';

  IF v_job_count <> 1 THEN
    RAISE EXCEPTION 'expected exactly one one-minute outbox cron job, found %', v_job_count;
  END IF;
END;
$test$;
