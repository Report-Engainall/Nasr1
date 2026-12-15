BEGIN;

-- Customer reservation RPCs already select and persist the exact FEFO batch IDs.
-- The inventory-balance BEFORE trigger applies those exact rows. The generic
-- AFTER trigger must not apply the same reservation delta a second time.
CREATE OR REPLACE FUNCTION public.sync_inventory_batches_after_balance_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $function$
DECLARE
 v_org uuid; v_hd numeric(15,3):=NEW.quantity_on_hand-OLD.quantity_on_hand; v_rd numeric(15,3):=NEW.quantity_reserved-OLD.quantity_reserved;
 v_lot record; v_left numeric(15,3); v_take numeric(15,3); v_h numeric(15,3); v_r numeric(15,3);
BEGIN
 IF nullif(current_setting('app.customer_item_reservation_batch_override',true),'') IS NOT NULL THEN
  RETURN NEW;
 END IF;
 IF v_hd=0 AND v_rd=0 THEN RETURN NEW; END IF;
 SELECT p.organization_id INTO v_org FROM public.products p JOIN public.warehouses w ON w.id=NEW.warehouse_id AND w.organization_id=p.organization_id WHERE p.id=NEW.product_id;
 IF v_org IS NULL THEN RAISE EXCEPTION USING ERRCODE='23514',MESSAGE='stock product and warehouse tenant mismatch'; END IF;
 SELECT COALESCE(pg_catalog.sum(b.quantity_on_hand),0)::numeric(15,3),COALESCE(pg_catalog.sum(b.quantity_reserved),0)::numeric(15,3)
 INTO v_h,v_r FROM public.inventory_batches b WHERE b.product_id=NEW.product_id AND b.warehouse_id=NEW.warehouse_id;
 IF v_h=NEW.quantity_on_hand AND v_r=NEW.quantity_reserved THEN RETURN NEW; END IF;
 IF v_h IS DISTINCT FROM OLD.quantity_on_hand OR v_r IS DISTINCT FROM OLD.quantity_reserved THEN
  RAISE EXCEPTION USING ERRCODE='55000',MESSAGE='batch ledger differs from previous aggregate stock balance'; END IF;
 IF v_hd>0 AND v_rd>=0 AND v_rd<=v_hd THEN
  INSERT INTO public.inventory_batches(organization_id,product_id,warehouse_id,received_at,quantity_on_hand,quantity_reserved,source_type,source_reference_type)
  VALUES(v_org,NEW.product_id,NEW.warehouse_id,pg_catalog.now(),v_hd,v_rd,'unattributed_balance_increase','balance_update');
 ELSIF v_hd=0 AND v_rd>0 THEN
  v_left:=v_rd;
  FOR v_lot IN SELECT b.id,b.quantity_on_hand,b.quantity_reserved FROM public.inventory_batches b
   WHERE b.product_id=NEW.product_id AND b.warehouse_id=NEW.warehouse_id AND b.quantity_on_hand>b.quantity_reserved
    AND (b.expiry_date IS NULL OR b.expiry_date >= (pg_catalog.now() AT TIME ZONE 'UTC')::date)
   ORDER BY b.expiry_date ASC NULLS LAST,b.received_at,b.id FOR UPDATE
  LOOP
   EXIT WHEN v_left<=0; v_take:=LEAST(v_left,v_lot.quantity_on_hand-v_lot.quantity_reserved);
   UPDATE public.inventory_batches SET quantity_reserved=quantity_reserved+v_take WHERE id=v_lot.id; v_left:=v_left-v_take;
  END LOOP;
  IF v_left>0 THEN RAISE EXCEPTION USING ERRCODE='22023',MESSAGE='reservation exceeds non-expired batch quantities'; END IF;
 ELSIF v_hd=0 AND v_rd<0 THEN
  v_left:=-v_rd;
  FOR v_lot IN SELECT b.id,b.quantity_reserved FROM public.inventory_batches b WHERE b.product_id=NEW.product_id AND b.warehouse_id=NEW.warehouse_id AND b.quantity_reserved>0
   ORDER BY b.expiry_date ASC NULLS LAST,b.received_at,b.id FOR UPDATE
  LOOP
   EXIT WHEN v_left<=0; v_take:=LEAST(v_left,v_lot.quantity_reserved);
   UPDATE public.inventory_batches SET quantity_reserved=quantity_reserved-v_take WHERE id=v_lot.id; v_left:=v_left-v_take;
  END LOOP;
  IF v_left>0 THEN RAISE EXCEPTION USING ERRCODE='22023',MESSAGE='reservation release exceeds batch reservations'; END IF;
 ELSIF v_hd<0 AND v_rd=0 THEN
  v_left:=-v_hd;
  FOR v_lot IN SELECT b.id,b.quantity_on_hand,b.quantity_reserved FROM public.inventory_batches b WHERE b.product_id=NEW.product_id AND b.warehouse_id=NEW.warehouse_id AND b.quantity_on_hand>b.quantity_reserved
   ORDER BY b.expiry_date ASC NULLS LAST,b.received_at,b.id FOR UPDATE
  LOOP
   EXIT WHEN v_left<=0; v_take:=LEAST(v_left,v_lot.quantity_on_hand-v_lot.quantity_reserved);
   UPDATE public.inventory_batches SET quantity_on_hand=quantity_on_hand-v_take WHERE id=v_lot.id; v_left:=v_left-v_take;
  END LOOP;
  IF v_left>0 THEN RAISE EXCEPTION USING ERRCODE='22023',MESSAGE='stock decrease exceeds available batch quantities'; END IF;
 ELSIF v_hd<0 AND v_rd<0 AND (-v_rd)<=(-v_hd) THEN
  v_left:=-v_rd;
  FOR v_lot IN SELECT b.id,b.quantity_on_hand,b.quantity_reserved FROM public.inventory_batches b WHERE b.product_id=NEW.product_id AND b.warehouse_id=NEW.warehouse_id AND b.quantity_reserved>0
   ORDER BY b.expiry_date ASC NULLS LAST,b.received_at,b.id FOR UPDATE
  LOOP
   EXIT WHEN v_left<=0; v_take:=LEAST(v_left,v_lot.quantity_reserved);
   UPDATE public.inventory_batches SET quantity_on_hand=quantity_on_hand-v_take,quantity_reserved=quantity_reserved-v_take WHERE id=v_lot.id;
   v_left:=v_left-v_take;
  END LOOP;
  IF v_left>0 THEN RAISE EXCEPTION USING ERRCODE='22023',MESSAGE='reserved stock decrease exceeds batch reservations'; END IF;
  v_left:=(-v_hd)-(-v_rd);
  FOR v_lot IN SELECT b.id,b.quantity_on_hand,b.quantity_reserved FROM public.inventory_batches b WHERE b.product_id=NEW.product_id AND b.warehouse_id=NEW.warehouse_id AND b.quantity_on_hand>b.quantity_reserved
   ORDER BY b.expiry_date ASC NULLS LAST,b.received_at,b.id FOR UPDATE
  LOOP
   EXIT WHEN v_left<=0; v_take:=LEAST(v_left,v_lot.quantity_on_hand-v_lot.quantity_reserved);
   UPDATE public.inventory_batches SET quantity_on_hand=quantity_on_hand-v_take WHERE id=v_lot.id; v_left:=v_left-v_take;
  END LOOP;
  IF v_left>0 THEN RAISE EXCEPTION USING ERRCODE='22023',MESSAGE='available stock decrease exceeds batch quantities'; END IF;
 ELSE
  RAISE EXCEPTION USING ERRCODE='22023',MESSAGE='unsupported stock delta; use atomic inventory commands';
 END IF;
 SELECT COALESCE(pg_catalog.sum(b.quantity_on_hand),0)::numeric(15,3),COALESCE(pg_catalog.sum(b.quantity_reserved),0)::numeric(15,3)
 INTO v_h,v_r FROM public.inventory_batches b WHERE b.product_id=NEW.product_id AND b.warehouse_id=NEW.warehouse_id;
 IF v_h IS DISTINCT FROM NEW.quantity_on_hand OR v_r IS DISTINCT FROM NEW.quantity_reserved THEN
  RAISE EXCEPTION USING ERRCODE='55000',MESSAGE='batch lot totals do not match aggregate stock balance'; END IF;
 RETURN NEW;
END;
$function$;

-- Strengthen the exact-batch override itself. Once the generic AFTER trigger
-- defers to this path, this trigger must prove old and new ledger parity.
CREATE OR REPLACE FUNCTION public.apply_customer_item_reservation_batch_override()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $function$
DECLARE
  v_override text:=nullif(current_setting('app.customer_item_reservation_batch_override',true),'');
  v_rows integer;
  v_delta numeric(15,3):=NEW.quantity_reserved-OLD.quantity_reserved;
  v_total numeric(15,3);
  v_item record;
  v_org uuid;
  v_batch_on_hand numeric(15,3);
  v_batch_reserved numeric(15,3);
BEGIN
  IF v_override IS NULL OR v_delta=0 THEN RETURN NEW; END IF;
  IF NEW.quantity_on_hand IS DISTINCT FROM OLD.quantity_on_hand THEN
    RAISE EXCEPTION USING ERRCODE='55000',MESSAGE='customer reservation override cannot change on-hand stock';
  END IF;

  SELECT p.organization_id INTO v_org
    FROM public.products p
    JOIN public.warehouses w ON w.id=NEW.warehouse_id AND w.organization_id=p.organization_id
   WHERE p.id=NEW.product_id;
  IF v_org IS NULL THEN
    RAISE EXCEPTION USING ERRCODE='23514',MESSAGE='reservation batch allocation crosses product/warehouse organization';
  END IF;

  SELECT COALESCE(pg_catalog.sum(b.quantity_on_hand),0)::numeric(15,3),
         COALESCE(pg_catalog.sum(b.quantity_reserved),0)::numeric(15,3)
    INTO v_batch_on_hand,v_batch_reserved
    FROM public.inventory_batches b
   WHERE b.organization_id=v_org AND b.product_id=NEW.product_id AND b.warehouse_id=NEW.warehouse_id;
  IF v_batch_on_hand IS DISTINCT FROM OLD.quantity_on_hand
     OR v_batch_reserved IS DISTINCT FROM OLD.quantity_reserved THEN
    RAISE EXCEPTION USING ERRCODE='55000',MESSAGE='customer reservation batch ledger differs from the previous aggregate balance';
  END IF;

  IF pg_catalog.jsonb_typeof(v_override::jsonb)<>'array' THEN
    RAISE EXCEPTION USING ERRCODE='22023',MESSAGE='customer reservation batch override must be an array';
  END IF;
  SELECT COALESCE(pg_catalog.sum((x.value->>'quantity')::numeric),0)::numeric(15,3)
    INTO v_total
    FROM pg_catalog.jsonb_array_elements(v_override::jsonb) x(value);
  IF v_total<>pg_catalog.abs(v_delta) THEN
    RAISE EXCEPTION USING ERRCODE='23514',MESSAGE='reservation batch allocation does not match aggregate reservation delta';
  END IF;

  FOR v_item IN
    SELECT x.batch_id,x.quantity
      FROM pg_catalog.jsonb_to_recordset(v_override::jsonb) AS x(batch_id uuid,quantity numeric)
     ORDER BY x.batch_id
  LOOP
    IF v_item.batch_id IS NULL OR v_item.quantity IS NULL OR v_item.quantity<=0
       OR v_item.quantity::text IN ('NaN','Infinity','-Infinity') THEN
      RAISE EXCEPTION USING ERRCODE='22023',MESSAGE='invalid reservation batch allocation row';
    END IF;

    UPDATE public.inventory_batches b
       SET quantity_reserved=b.quantity_reserved+CASE WHEN v_delta>0 THEN v_item.quantity ELSE -v_item.quantity END
      FROM public.products p,public.warehouses w
     WHERE b.id=v_item.batch_id
       AND b.product_id=NEW.product_id
       AND b.warehouse_id=NEW.warehouse_id
       AND b.organization_id=v_org
       AND p.id=b.product_id AND p.organization_id=b.organization_id
       AND w.id=b.warehouse_id AND w.organization_id=b.organization_id
       AND (
         (v_delta>0 AND b.quantity_on_hand-b.quantity_reserved>=v_item.quantity
           AND (b.expiry_date IS NULL OR b.expiry_date>=(statement_timestamp() AT TIME ZONE 'UTC')::date))
         OR
         (v_delta<0 AND b.quantity_reserved>=v_item.quantity)
       );
    GET DIAGNOSTICS v_rows=ROW_COUNT;
    IF v_rows<>1 THEN
      RAISE EXCEPTION USING ERRCODE='23514',MESSAGE='selected batch is no longer eligible for this reservation change';
    END IF;
  END LOOP;

  SELECT COALESCE(pg_catalog.sum(b.quantity_on_hand),0)::numeric(15,3),
         COALESCE(pg_catalog.sum(b.quantity_reserved),0)::numeric(15,3)
    INTO v_batch_on_hand,v_batch_reserved
    FROM public.inventory_batches b
   WHERE b.organization_id=v_org AND b.product_id=NEW.product_id AND b.warehouse_id=NEW.warehouse_id;
  IF v_batch_on_hand IS DISTINCT FROM NEW.quantity_on_hand
     OR v_batch_reserved IS DISTINCT FROM NEW.quantity_reserved THEN
    RAISE EXCEPTION USING ERRCODE='55000',MESSAGE='customer reservation batch override did not restore exact aggregate ledger parity';
  END IF;
  RETURN NEW;
END;
$function$;

COMMIT;
