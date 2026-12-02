-- Isolated PostgreSQL only (rolled back): partial/full credit note numbering and remaining balance.
\set ON_ERROR_STOP on
BEGIN;
INSERT INTO public.orders(id,order_number,plan_name,price,email,phone,payment_status,paid_at)
VALUES('99999999-0000-4000-8000-000000000021','CREDIT-CHECK','Standartinis',99,'credit-check@example.invalid','000','PAID',now());
DO $$
DECLARE inv public.invoices; a public.credit_notes; b public.credit_notes; again public.credit_notes; start int;
BEGIN
 SELECT credit_last_number INTO start FROM public.invoice_settings WHERE id;
 inv:=public.issue_invoice('99999999-0000-4000-8000-000000000021');
 INSERT INTO public.order_refunds(id,order_id,montonio_refund_uuid,amount_cents,status,provider_created_at,event_at) VALUES
  ('99999999-0000-4000-8000-000000000022',inv.order_id,gen_random_uuid(),2500,'SUCCESSFUL',now(),now()),
  ('99999999-0000-4000-8000-000000000023',inv.order_id,gen_random_uuid(),7400,'SUCCESSFUL',now(),now()),
  ('99999999-0000-4000-8000-000000000024',inv.order_id,gen_random_uuid(),100,'PENDING',now(),now());
 a:=public.issue_credit_note('99999999-0000-4000-8000-000000000022');
 IF a.total_amount<>25 OR a.remaining_total<>74 OR a.original_total<>99 THEN RAISE EXCEPTION 'Partial 25 of 99 must leave 74'; END IF;
 again:=public.issue_credit_note('99999999-0000-4000-8000-000000000022');
 IF again.id<>a.id THEN RAISE EXCEPTION 'Repeat must return same credit note'; END IF;
 b:=public.issue_credit_note('99999999-0000-4000-8000-000000000023');
 IF b.remaining_total<>0 THEN RAISE EXCEPTION 'Second refund must leave 0'; END IF;
 IF (SELECT credit_last_number FROM public.invoice_settings WHERE id)<>start+2 THEN RAISE EXCEPTION 'Numbering must advance by exactly 2'; END IF;
 IF a.credit_note_number=b.credit_note_number THEN RAISE EXCEPTION 'Duplicate number'; END IF;
 BEGIN PERFORM public.issue_credit_note('99999999-0000-4000-8000-000000000024'); RAISE EXCEPTION 'pending accepted';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'Refund not successful' THEN RAISE; END IF; END;
 RAISE NOTICE 'PASS % % remaining % then %', a.credit_note_number, b.credit_note_number, a.remaining_total, b.remaining_total;
END $$;
ROLLBACK;
