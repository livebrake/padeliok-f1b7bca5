export function needsReopeningReason(current: string, next: string) {
  return current === 'Atlikta' && next !== 'Atlikta';
}

export function validateStatusChange(current: string, next: string, reason = '') {
  if (needsReopeningReason(current, next) && !reason.trim()) {
    throw new Error('Nurodykite būsenos keitimo priežastį.');
  }
}

export function validateReportResend(sentAt: string | null, expectedSentAt: string | null, confirmed: boolean, reason = '') {
  if (sentAt !== expectedSentAt) throw new Error('Siuntimo informacija pasikeitė. Atnaujinkite užsakymą prieš siųsdami.');
  if (sentAt && !confirmed) throw new Error('Patvirtinkite pakartotinį ataskaitos siuntimą.');
  if (sentAt && !reason.trim()) throw new Error('Nurodykite pakartotinio siuntimo priežastį.');
}

const REPORT_NOTE_PREFIX = 'Ataskaita išsiųsta klientui el. paštu (';
const REASON_SEPARATOR = '\nPakartotinio siuntimo priežastis: ';

export function reportAuditNote(email: string, reason = '') {
  const note = `${REPORT_NOTE_PREFIX}${email}).${reason.trim() ? `${REASON_SEPARATOR}${reason.trim()}` : ''}`;
  if (note.length > 2000) throw new Error('Pakartotinio siuntimo priežastis per ilga.');
  return note;
}

export function reportReasonLimit(email: string) {
  return 2000 - reportAuditNote(email).length - REASON_SEPARATOR.length;
}

export function reportSendSummary(logs: readonly { action_type: string; description: string; created_at: string }[], sentAt: string | null) {
  const sends = logs.filter(log => log.action_type === 'NOTE' && log.description.startsWith(REPORT_NOTE_PREFIX))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const latest = sends[0];
  const separator = latest?.description.indexOf(REASON_SEPARATOR) ?? -1;
  return { count: Math.max(sends.length, sentAt ? 1 : 0), reason: latest && separator >= 0 ? latest.description.slice(separator + REASON_SEPARATOR.length) : null };
}

export function reportSendKey(orderId: string, sentAt: string | null) {
  return `report-${orderId}-${sentAt ?? 'first'}`;
}