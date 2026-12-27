-- Schedule only recent OrderCreated events. Historical pending rows are intentionally
-- left untouched so the scheduler cannot emit misleading "new order" alerts for old orders.
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;

-- Supabase's Cron module requires the postgres scheduler role to own the job metadata access.
GRANT USAGE ON SCHEMA cron TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA cron TO postgres;

CREATE OR REPLACE FUNCTION public.run_recent_order_created_outbox_events()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_worker text := 'cron-outbox:' || pg_catalog.gen_random_uuid()::text;
  v_candidate record;
  v_claimed public.outbox_events%ROWTYPE;
  v_claimed_count integer := 0;
  v_processed_count integer := 0;
  v_retry_count integer := 0;
BEGIN
  FOR v_candidate IN
    SELECT e.id
      FROM public.outbox_events e
     WHERE e.event_type = 'OrderCreated'
       AND e.created_at >= pg_catalog.now() - interval '24 hours'
       AND (
         (e.status IN ('pending','retry') AND e.next_attempt_at <= pg_catalog.now())
         OR (
           e.status = 'processing'
           AND e.locked_at IS NOT NULL
           AND e.locked_at <= pg_catalog.now() - interval '5 minutes'
         )
       )
     ORDER BY e.next_attempt_at, e.created_at, e.id
     LIMIT 20
  LOOP
    SELECT claimed.*
      INTO v_claimed
      FROM public.claim_outbox_events(v_worker, 1, 300, v_candidate.id) AS claimed;

    IF NOT FOUND THEN
      CONTINUE;
    END IF;

    v_claimed_count := v_claimed_count + 1;
    BEGIN
      PERFORM public.process_outbox_event(v_claimed.id, v_worker);
      v_processed_count := v_processed_count + 1;
    EXCEPTION WHEN OTHERS THEN
      PERFORM public.fail_outbox_event(
        v_claimed.id,
        v_worker,
        'SCHEDULED_WORKER_ERROR',
        'Scheduled worker could not process the order event.'
      );
      v_retry_count := v_retry_count + 1;
    END;
  END LOOP;

  RETURN pg_catalog.jsonb_build_object(
    'claimed', v_claimed_count,
    'processed', v_processed_count,
    'retry_scheduled', v_retry_count,
    'stale_events_replayed', 0
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.run_recent_order_created_outbox_events()
  FROM PUBLIC, anon, authenticated;

DO $schedule$
DECLARE
  v_job_id bigint;
BEGIN
  FOR v_job_id IN
    SELECT jobid
      FROM cron.job
     WHERE jobname = 'aghbari-order-created-outbox'
  LOOP
    PERFORM cron.unschedule(v_job_id);
  END LOOP;

  PERFORM cron.schedule(
    'aghbari-order-created-outbox',
    '* * * * *',
    'SELECT public.run_recent_order_created_outbox_events();'
  );
END;
$schedule$;

COMMENT ON FUNCTION public.run_recent_order_created_outbox_events() IS
  'Processes only OrderCreated outbox events created within the previous 24 hours; older pending rows are not replayed.';
