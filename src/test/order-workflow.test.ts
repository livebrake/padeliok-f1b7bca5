import { describe, expect, it } from 'vitest';
import { needsReopeningReason, validateStatusChange, validateReportResend, reportSendKey, reportAuditNote, reportReasonLimit, reportSendSummary } from '@/lib/order-workflow';

describe('completed order safeguards', () => {
  it('requires a nonempty reason for every exit from Atlikta', () => {
    for (const next of ['Naujas', 'Vykdoma', 'Atšaukta']) {
      expect(needsReopeningReason('Atlikta', next)).toBe(true);
      expect(() => validateStatusChange('Atlikta', next, '  ')).toThrow();
    }
  });
  it('accepts one character rather than requiring five', () => {
    expect(() => validateStatusChange('Atlikta', 'Vykdoma', 'a')).not.toThrow();
  });
  it('does not require a reason when retaining Atlikta', () => {
    expect(() => validateStatusChange('Atlikta', 'Atlikta')).not.toThrow();
  });
  it('requires explicit repeat-send confirmation', () => {
    expect(() => validateReportResend('2026-11-25T16:40:00Z', '2026-11-25T16:40:00Z', false)).toThrow();
    expect(() => validateReportResend('2026-11-25T16:40:00Z', '2026-11-25T16:40:00Z', true, 'Papildyta analizė')).not.toThrow();
  });
  it('requires a nonblank reason for every repeat send', () => {
    for (const reason of ['', '  ', '\n']) expect(() => validateReportResend('sent', 'sent', true, reason)).toThrow('priežastį');
    expect(() => validateReportResend('sent', 'sent', true, 'a')).not.toThrow();
  });
  it('does not require a reason for the first send', () => {
    expect(() => validateReportResend(null, null, false)).not.toThrow();
  });
  it('keeps the complete audit note within the existing 2000 character storage limit', () => {
    const limit = reportReasonLimit('test@example.com');
    expect(reportAuditNote('test@example.com', 'a'.repeat(limit))).toHaveLength(2000);
    expect(() => reportAuditNote('test@example.com', 'a'.repeat(limit + 1))).toThrow('per ilga');
  });
  it('counts only sent-report notes and keeps the latest reason, including legacy sends', () => {
    const logs = [
      { action_type: 'NOTE', description: reportAuditNote('test@example.com'), created_at: '2026-11-25T16:40:00Z' },
      { action_type: 'NOTE', description: reportAuditNote('test@example.com', '  Papildyta analizė\npagal prašymą  '), created_at: '2026-11-26T16:40:00Z' },
      { action_type: 'NOTE', description: 'Klientas paskambino', created_at: '2026-11-27T16:40:00Z' },
    ];
    expect(reportSendSummary(logs, '2026-11-26T16:40:00Z')).toEqual({ count: 2, reason: 'Papildyta analizė\npagal prašymą' });
    expect(reportSendSummary([], 'sent')).toEqual({ count: 1, reason: null });
    expect(reportSendSummary([], null)).toEqual({ count: 0, reason: null });
  });
  it('rejects stale dialogs even when repeat-send is confirmed', () => {
    expect(() => validateReportResend('2026-11-26T09:00:00Z', null, true)).toThrow();
  });
  it('uses the same provider key for concurrent first-send requests and a new key for intentional resends', () => {
    expect(reportSendKey('PAD-1027', null)).toBe('report-PAD-1027-first');
    expect(reportSendKey('PAD-1027', '2026-11-25T16:40:00Z')).not.toBe(reportSendKey('PAD-1027', null));
  });
});