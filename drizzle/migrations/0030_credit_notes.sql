ALTER TABLE public.invoice_settings ADD COLUMN credit_series_prefix text NOT NULL DEFAULT 'KR', ADD COLUMN credit_last_number integer NOT NULL DEFAULT 0;

CREATE TABLE public.credit_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id),
  invoice_id uuid NOT NULL REFERENCES public.invoices(id),
  refund_id uuid NOT NULL UNIQUE REFERENCES public.order_refunds(id),
  credit_note_number text NOT NULL UNIQUE,
  issue_date timestamptz NOT NULL DEFAULT now(),
  line_item text NOT NULL,
  reason text NOT NULL,
  original_total numeric NOT NULL,
  total_amount numeric NOT NULL,
  remaining_total numeric NOT NULL,
  vat_rate numeric NOT NULL DEFAULT 0,
  vat_amount numeric NOT NULL,
  amount_without_vat numeric NOT NULL,
  buyer_details jsonb NOT NULL,
  seller_details jsonb NOT NULL,
  email_claimed_at timestamptz,
  email_sent_at timestamptz
);
GRANT SELECT ON public.credit_notes TO authenticated;
GRANT ALL ON public.credit_notes TO service_role;
ALTER TABLE public.credit_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Super admin reads credit notes" ON public.credit_notes FOR SELECT TO authenticated USING ((select public.team_access()) = 'super_admin');
CREATE INDEX credit_notes_order_id_idx ON public.credit_notes(order_id);
CREATE INDEX credit_notes_invoice_id_idx ON public.credit_notes(invoice_id);
CREATE INDEX credit_notes_issue_date_idx ON public.credit_notes(issue_date);

CREATE OR REPLACE FUNCTION public.issue_credit_note(refund_uuid uuid)
 RETURNS public.credit_notes
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE s public.invoice_settings; r public.order_refunds; inv public.invoices; o public.orders; cn public.credit_notes; n integer; amount numeric; already numeric; vat numeric; remaining numeric;
BEGIN
  SELECT * INTO cn FROM public.credit_notes WHERE refund_id = refund_uuid;
  IF FOUND THEN RETURN cn; END IF;
  SELECT * INTO r FROM public.order_refunds WHERE id = refund_uuid;
  IF NOT FOUND OR r.status <> 'SUCCESSFUL' THEN RAISE EXCEPTION 'Refund not successful'; END IF;
  SELECT * INTO inv FROM public.invoices WHERE order_id = r.order_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Original invoice missing'; END IF;
  SELECT * INTO o FROM public.orders WHERE id = r.order_id;
  SELECT * INTO s FROM public.invoice_settings WHERE id FOR UPDATE;
  SELECT * INTO cn FROM public.credit_notes WHERE refund_id = refund_uuid;
  IF FOUND THEN RETURN cn; END IF;
  amount := round(r.amount_cents::numeric / 100, 2);
  SELECT coalesce(sum(total_amount), 0) INTO already FROM public.credit_notes WHERE invoice_id = inv.id;
  remaining := round(inv.total_amount::numeric - already - amount, 2);
  IF remaining < 0 THEN RAISE EXCEPTION 'Credit exceeds invoice total'; END IF;
  n := s.credit_last_number + 1;
  UPDATE public.invoice_settings SET credit_last_number = n WHERE id;
  vat := CASE WHEN inv.vat_rate > 0 THEN round(amount * inv.vat_rate / (100 + inv.vat_rate), 2) ELSE 0 END;
  INSERT INTO public.credit_notes (order_id, invoice_id, refund_id, credit_note_number, issue_date, line_item, reason, original_total, total_amount, remaining_total, vat_rate, vat_amount, amount_without_vat, buyer_details, seller_details)
  VALUES (o.id, inv.id, r.id, s.credit_series_prefix || lpad(n::text, 4, '0'), r.event_at,
    CASE WHEN remaining = 0 AND already = 0 THEN 'Lėšų grąžinimas: ' ELSE 'Dalinis lėšų grąžinimas / kainos korekcija: ' END || inv.line_item,
    coalesce(nullif(btrim(r.status_description), ''), 'Paslaugos atsisakymas / lėšų grąžinimas pagal užsakymą #' || o.order_number),
    inv.total_amount, amount, remaining, inv.vat_rate, vat, amount - vat, inv.buyer_details,
    jsonb_build_object('company_name', s.company_name, 'company_code', s.company_code, 'vat_code', s.vat_code, 'company_address', s.company_address,
      'bank_name', s.bank_name, 'bank_iban', s.bank_iban, 'is_vat_payer', s.is_vat_payer,
      'original_invoice_number', inv.invoice_number, 'original_invoice_date', inv.issue_date))
  RETURNING * INTO cn;
  RETURN cn;
END $function$;
REVOKE EXECUTE ON FUNCTION public.issue_credit_note(uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.issue_credit_note(uuid) TO service_role;