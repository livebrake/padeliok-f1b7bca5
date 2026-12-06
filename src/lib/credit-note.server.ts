/** Issue the credit note for a successful refund, then email it once under a retryable lease. */
export async function fulfillCreditNote(montonioRefundUuid: string) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data: refund, error: refundError } = await supabaseAdmin.from('order_refunds')
    .select('id, status').eq('montonio_refund_uuid', montonioRefundUuid).maybeSingle();
  if (refundError) throw refundError;
  if (!refund || refund.status !== 'SUCCESSFUL') return;
  const { data: cn, error } = await supabaseAdmin.rpc('issue_credit_note', { refund_uuid: refund.id });
  if (error || !cn) throw error ?? new Error('Nepavyko išrašyti kreditinės sąskaitos.');
  const { data: existingLog } = await supabaseAdmin.from('order_audit_logs').select('id')
    .eq('order_id', cn.order_id).eq('action_type', 'SYSTEM_EVENT').eq('description', `Išrašyta kreditinė sąskaita ${cn.credit_note_number}`).maybeSingle();
  if (!existingLog) await supabaseAdmin.from('order_audit_logs').insert({ order_id: cn.order_id, actor_name: 'SISTEMA', action_type: 'SYSTEM_EVENT', description: `Išrašyta kreditinė sąskaita ${cn.credit_note_number}` });
  console.info('refund.credit_note_ready', { refundId: refund.id, creditNoteId: cn.id });

  const staleAt = new Date(Date.now() - 5 * 60_000).toISOString();
  const { data: claimed, error: claimError } = await supabaseAdmin.from('credit_notes')
    .update({ email_claimed_at: new Date().toISOString() })
    .eq('id', cn.id).is('email_sent_at', null)
    .or(`email_claimed_at.is.null,email_claimed_at.lt.${staleAt}`)
    .select('*').maybeSingle();
  if (claimError) throw claimError;
  if (!claimed) return;
  try {
    const { data: order, error: orderError } = await supabaseAdmin.from('orders')
      .select('order_number, email, full_name, company_name').eq('id', cn.order_id).single();
    if (orderError) throw orderError;
    const { sendCreditNoteEmail } = await import('@/lib/order-emails.server');
    await sendCreditNoteEmail(claimed, order);
    const { error: markError } = await supabaseAdmin.from('credit_notes')
      .update({ email_sent_at: new Date().toISOString() }).eq('id', cn.id);
    if (markError) throw markError;
    await supabaseAdmin.from('order_audit_logs').insert({ order_id: cn.order_id, actor_name: 'SISTEMA', action_type: 'SYSTEM_EVENT', description: `Kreditinė sąskaita ${cn.credit_note_number} išsiųsta klientui el. paštu ${order.email}` });
  } catch (e) {
    await supabaseAdmin.from('credit_notes').update({ email_claimed_at: null }).eq('id', cn.id);
    throw e;
  }
}
