import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const config = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
  headers: { source: string; headers: { key: string; value: string }[] }[];
};
const policy = config.headers.find(rule => rule.source === '/(.*)')?.headers
  .find(header => header.key === 'Content-Security-Policy')?.value ?? '';
const sources = (directive: string) => policy.split(';').map(part => part.trim().split(/\s+/))
  .find(part => part[0] === directive)?.slice(1) ?? [];

describe('deployed browser CSP', () => {
  it('allows the actual authentication origin observed on the published site', () => {
    expect(sources('connect-src')).toContain('https://zqppopadzpzxfpomlonu.supabase.co');
    expect(sources('connect-src')).toContain('wss://zqppopadzpzxfpomlonu.supabase.co');
  });
  it('allows the configured Cloud authentication and realtime origin', () => {
    expect(sources('connect-src')).toContain('https://c--520e88e5-eb85-446d-a690-6d6ae9612c69-prod.lovable.cloud');
    expect(sources('connect-src')).toContain('wss://c--520e88e5-eb85-446d-a690-6d6ae9612c69-prod.lovable.cloud');
  });
  it('retains the direct backend origin for existing deployments', () => {
    expect(sources('connect-src')).toContain('https://dqaqwqiuguqckiopaahd.supabase.co');
    expect(sources('connect-src')).toContain('wss://dqaqwqiuguqckiopaahd.supabase.co');
  });
  it('permits the existing external font stylesheet and fonts', () => {
    expect(sources('style-src')).toContain('https://fonts.googleapis.com');
    expect(sources('font-src')).toContain('https://fonts.gstatic.com');
  });
  it('permits local PDF workers without permitting plugins', () => {
    expect(sources('worker-src')).toEqual(["'self'", 'blob:']);
    expect(sources('object-src')).toEqual(["'none'"]);
  });
  it('keeps connections narrow and excludes server-only mail and payment APIs', () => {
    expect(sources('connect-src').some(source => source.includes('*'))).toBe(false);
    expect(sources('connect-src')).not.toContain('https://api.resend.com');
    expect(sources('connect-src')).not.toContain('https://*.montonio.com');
    expect(sources('frame-ancestors')).toEqual(["'none'"]);
  });
});