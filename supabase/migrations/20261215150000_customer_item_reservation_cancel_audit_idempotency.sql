BEGIN;

-- A customer cancellation must have one authoritative append-only event carrying
-- the same idempotency key/fingerprint as the RPC. Previously the internal stock
-- release inserted an unkeyed cancelled event and the public RPC inserted a second
-- keyed event for the same transition.
CREATE OR REPLACE FUNCTION public.customer_item_reservation_release_internal(
  p_reservation_id uuid,
  p_terminal_status text,
  p_actor_profile_id uuid,
  p_idempotency_key text,
  p_request_fingerprint text
)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $function$
DECLARE
  v_res public.customer_item_reservations%ROWTYPE;
  v_wh record;
  v_after numeric(15,3);
  v_override jsonb;
  v_updated boolean;
BEGIN
  IF p_terminal_status NOT IN ('cancelled','expired') THEN
    RAISE EXCEPTION USING ERRCODE='22023',MESSAGE='unsupported reservation release status';
  END IF;

  SELECT * INTO v_res FROM public.customer_item_reservations
   WHERE id=p_reservation_id FOR UPDATE;
  IF NOT FOUND OR v_res.status<>'active' THEN RETURN false; END IF;

  FOR v_wh IN
    SELECT l.warehouse_id,pg_catalog.sum(l.quantity)::numeric(15,3) quantity
      FROM public.customer_item_reservation_batches l
     WHERE l.reservation_id=v_res.id
     GROUP BY l.warehouse_id
     ORDER BY l.warehouse_id
  LOOP
    SELECT pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
      'batch_id',l.inventory_batch_id,'quantity',l.quantity
    ) ORDER BY l.inventory_batch_id)
      INTO v_override
      FROM public.customer_item_reservation_batches l
     WHERE l.reservation_id=v_res.id AND l.warehouse_id=v_wh.warehouse_id;

    PERFORM pg_catalog.set_config('app.customer_item_reservation_batch_override',v_override::text,true);
    UPDATE public.inventory_balances ib
       SET quantity_reserved=ib.quantity_reserved-v_wh.quantity,
           last_movement_at=statement_timestamp(),updated_at=statement_timestamp()
     WHERE ib.product_id=v_res.product_id AND ib.warehouse_id=v_wh.warehouse_id
       AND ib.quantity_reserved>=v_wh.quantity
     RETURNING ib.quantity_available INTO v_after;
    v_updated:=FOUND;
    PERFORM pg_catalog.set_config('app.customer_item_reservation_batch_override','',true);
    IF NOT v_updated THEN
      RAISE EXCEPTION USING ERRCODE='22023',MESSAGE='customer reservation release no longer matches aggregate stock';
    END IF;

    INSERT INTO public.inventory_movements(
      product_id,warehouse_id,movement_type,quantity,balance_after,reference_type,reference_id,
      reason,created_by,inventory_batch_id
    )
    SELECT l.product_id,l.warehouse_id,'release_reservation',l.quantity,v_after,
      'customer_item_reservation',v_res.id,
      CASE WHEN p_terminal_status='expired' THEN 'تحرير حجز العميل بعد انتهاء المدة'
           ELSE 'تحرير حجز العميل بطلب الإلغاء' END,
      p_actor_profile_id,l.inventory_batch_id
    FROM public.customer_item_reservation_batches l
    WHERE l.reservation_id=v_res.id AND l.warehouse_id=v_wh.warehouse_id;
  END LOOP;

  UPDATE public.customer_item_reservations
     SET status=p_terminal_status,finished_at=statement_timestamp()
   WHERE id=v_res.id AND status='active';

  INSERT INTO public.customer_item_reservation_events(
    organization_id,reservation_id,customer_id,branch_id,actor_profile_id,event_type,
    idempotency_key,request_fingerprint,result
  ) VALUES (
    v_res.organization_id,v_res.id,v_res.customer_id,v_res.branch_id,p_actor_profile_id,
    p_terminal_status,p_idempotency_key,p_request_fingerprint,
    pg_catalog.jsonb_build_object(
      'reservation_id',v_res.id,'status',p_terminal_status,'cancelled',p_terminal_status='cancelled'
    )
  );
  RETURN true;
END;
$function$;
REVOKE ALL ON FUNCTION public.customer_item_reservation_release_internal(uuid,text,uuid,text,text) FROM PUBLIC,anon,authenticated,service_role;

DROP FUNCTION public.customer_item_reservation_release_internal(uuid,text,uuid);

CREATE OR REPLACE FUNCTION public.expire_customer_item_reservations_internal(
  p_limit integer DEFAULT 200,
  p_organization_id uuid DEFAULT NULL
)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $function$
DECLARE
  v_res record;
  v_count integer:=0;
BEGIN
  IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 2000 THEN
    RAISE EXCEPTION USING ERRCODE='22023',MESSAGE='reservation expiry batch size must be between 1 and 2000';
  END IF;
  FOR v_res IN
    SELECT r.id
      FROM public.customer_item_reservations r
     WHERE r.status='active'
       AND r.expires_at<=statement_timestamp()
       AND (p_organization_id IS NULL OR r.organization_id=p_organization_id)
     ORDER BY r.expires_at,r.id
     LIMIT p_limit
     FOR UPDATE SKIP LOCKED
  LOOP
    IF public.customer_item_reservation_release_internal(v_res.id,'expired',NULL,NULL,NULL) THEN
      v_count:=v_count+1;
    END IF;
  END LOOP;
  RETURN v_count;
END;
$function$;
REVOKE ALL ON FUNCTION public.expire_customer_item_reservations_internal(integer,uuid) FROM PUBLIC,anon,authenticated,service_role;

CREATE OR REPLACE FUNCTION public.cancel_my_customer_item_reservation(
  p_reservation_id uuid,
  p_idempotency_key text
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $function$
DECLARE
  v_profile uuid:=public.current_profile_id();
  v_org uuid:=public.current_organization_id();
  v_customer uuid:=public.current_customer_id();
  v_res public.customer_item_reservations%ROWTYPE;
  v_event public.customer_item_reservation_events%ROWTYPE;
  v_fingerprint text;
  v_result jsonb;
  v_released boolean;
BEGIN
  IF auth.uid() IS NULL OR v_profile IS NULL OR v_org IS NULL OR v_customer IS NULL
     OR p_reservation_id IS NULL OR p_idempotency_key IS NULL OR p_idempotency_key !~ '^[A-Za-z0-9_-]{16,128}$' THEN
    RAISE EXCEPTION USING ERRCODE='42501',MESSAGE='an authenticated customer and valid cancellation key are required';
  END IF;
  v_fingerprint:=pg_catalog.encode(extensions.digest(pg_catalog.jsonb_build_object(
    'reservation_id',p_reservation_id,'operation','cancel'
  )::text,'sha256'),'hex');
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
    v_org::text||':customer-item-reservation-idempotency:'||v_profile::text||':'||p_idempotency_key,0
  ));
  SELECT * INTO v_event FROM public.customer_item_reservation_events
   WHERE organization_id=v_org AND actor_profile_id=v_profile AND idempotency_key=p_idempotency_key;
  IF FOUND THEN
    IF v_event.request_fingerprint IS DISTINCT FROM v_fingerprint THEN
      RAISE EXCEPTION USING ERRCODE='23505',MESSAGE='idempotency key was already used for a different reservation operation';
    END IF;
    RETURN v_event.result;
  END IF;

  PERFORM public.expire_customer_item_reservations_internal(500,v_org);
  SELECT * INTO v_res FROM public.customer_item_reservations r
   WHERE r.id=p_reservation_id AND r.organization_id=v_org AND r.customer_id=v_customer
   FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION USING ERRCODE='42501',MESSAGE='reservation is not available to this customer';
  END IF;
  IF v_res.status='active' THEN
    -- The release transaction writes the single authoritative audit event with
    -- this request key. Do not append a second unkeyed cancellation event.
    v_released:=public.customer_item_reservation_release_internal(
      v_res.id,'cancelled',v_profile,p_idempotency_key,v_fingerprint
    );
    IF v_released THEN
      SELECT * INTO v_event FROM public.customer_item_reservation_events
       WHERE organization_id=v_org AND actor_profile_id=v_profile
         AND idempotency_key=p_idempotency_key;
      IF NOT FOUND OR v_event.reservation_id IS DISTINCT FROM p_reservation_id
         OR v_event.event_type<>'cancelled'
         OR v_event.request_fingerprint IS DISTINCT FROM v_fingerprint THEN
        RAISE EXCEPTION USING ERRCODE='55000',MESSAGE='the committed cancellation audit event could not be verified';
      END IF;
      RETURN v_event.result;
    END IF;
    SELECT * INTO v_res FROM public.customer_item_reservations WHERE id=p_reservation_id;
  END IF;
  -- Already-terminal reservations still receive a keyed, replayable response event.
  v_result:=pg_catalog.jsonb_build_object(
    'reservation_id',v_res.id,'status',v_res.status,'cancelled',v_res.status='cancelled'
  );
  INSERT INTO public.customer_item_reservation_events(
    organization_id,reservation_id,customer_id,branch_id,actor_profile_id,event_type,
    idempotency_key,request_fingerprint,result
  ) VALUES(v_org,v_res.id,v_customer,v_res.branch_id,v_profile,'cancelled',
    p_idempotency_key,v_fingerprint,v_result);
  RETURN v_result;
END;
$function$;

REVOKE ALL ON FUNCTION public.cancel_my_customer_item_reservation(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.cancel_my_customer_item_reservation(uuid,text) TO authenticated;

COMMENT ON FUNCTION public.cancel_my_customer_item_reservation(uuid,text) IS
  'Cancels a customer-owned reservation exactly once. The stock release, FEFO batch release, movement and single append-only keyed audit event commit atomically; retries replay the original result.';

COMMIT;
