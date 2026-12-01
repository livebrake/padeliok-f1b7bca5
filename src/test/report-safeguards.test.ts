import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ lookup: vi.fn(), download: vi.fn(), rpc: vi.fn(), update: vi.fn(), fetch: vi.fn() }));
vi.mock('@tanstack/react-start', () => ({ createServerFn: () => {
  const builder = { middleware: () => builder, inputValidator: () => builder, handler: (handler: (args: unknown) => unknown) => handler };
  return builder;
} }));
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }));
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: {
  from: () => { const chain = { select: () => chain, eq: () => chain, maybeSingle: mocks.lookup, update: mocks.update }; return chain; },
  storage: { from: () => ({ download: mocks.download }) },
} }));
import { sendReportEmail } from '@/lib/report.functions';

const invoke = (expectedSentAt: string | null, confirmResend: boolean, resendReason = '') => {
  const fn = sendReportEmail as unknown as (args: unknown) => Promise<unknown>;
  return fn({ data: { orderId: 'order', path: 'report.pdf', subject: 'Ataskaita', body: 'Sveiki', expectedSentAt, confirmResend, resendReason }, context: { supabase: { rpc: mocks.rpc } } });
};

describe('server repeat-send protection', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv('RESEND_API_KEY', 'unit-test-only');
    vi.stubGlobal('fetch', mocks.fetch);
    mocks.rpc.mockResolvedValue({ data: 'employee', error: null });
    mocks.lookup.mockResolvedValue({ data: { id: 'order', email: 'test@example.com', order_number: 'TEST', report_sent_at: '2026-11-25T16:40:00Z', response_file_paths: ['report.pdf'] }, error: null });
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
  it('blocks unconfirmed resend before downloading or sending', async () => {
    await expect(invoke('2026-11-25T16:40:00Z', false)).rejects.toThrow('Patvirtinkite');
    expect(mocks.download).not.toHaveBeenCalled();
  });
  it('blocks stale first-send dialog even with confirmation', async () => {
    await expect(invoke(null, true)).rejects.toThrow('informacija pasikeitė');
    expect(mocks.download).not.toHaveBeenCalled();
  });
  it('allows explicitly confirmed current resend to reach the attachment lookup', async () => {
    mocks.download.mockResolvedValue({ data: null, error: new Error('Missing test attachment') });
    await expect(invoke('2026-11-25T16:40:00Z', true, 'Papildyta analizė')).rejects.toThrow('failo');
    expect(mocks.download).toHaveBeenCalledWith('report.pdf');
  });
  it('rejects a confirmed resend without reason before attachment access or email delivery', async () => {
    await expect(invoke('2026-11-25T16:40:00Z', true, '  ')).rejects.toThrow('priežastį');
    expect(mocks.download).not.toHaveBeenCalled();
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
  it('preserves the trimmed reason in the authenticated audit only after provider acceptance', async () => {
    mocks.download.mockResolvedValue({ data: { arrayBuffer: async () => new TextEncoder().encode('test attachment').buffer }, error: null });
    mocks.fetch.mockResolvedValue(new Response('{}', { status: 200 }));
    mocks.update.mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) });
    await expect(invoke('2026-11-25T16:40:00Z', true, '  Papildyta analizė  ')).resolves.toEqual({ ok: true });
    expect(mocks.rpc).toHaveBeenCalledWith('change_team_order', { order_uuid: 'order', work_status: 'Atlikta', note_text: 'Ataskaita išsiųsta klientui el. paštu (test@example.com).\nPakartotinio siuntimo priežastis: Papildyta analizė' });
    const request = mocks.fetch.mock.calls[0]?.[1];
    expect(request?.body).not.toContain('Papildyta analizė');
  });
  it('does not record a send reason when the provider rejects the email', async () => {
    mocks.download.mockResolvedValue({ data: { arrayBuffer: async () => new TextEncoder().encode('test attachment').buffer }, error: null });
    mocks.fetch.mockResolvedValue(new Response('Rejected test email', { status: 500 }));
    await expect(invoke('2026-11-25T16:40:00Z', true, 'Papildyta analizė')).rejects.toThrow('Nepavyko išsiųsti');
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
    expect(mocks.update).not.toHaveBeenCalled();
  });
});