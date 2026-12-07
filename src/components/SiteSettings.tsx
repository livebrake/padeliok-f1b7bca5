import { DEFAULT_POST_PAYMENT_INFO } from '@/components/PaymentSuccessContent';
import { useEffect, useState } from 'react';
import { Clock3 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { DEFAULT_SITE_SETTINGS, timeBadge, type SiteSettings as S } from '@/lib/site-settings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const UNITS = [
  ['val.', 'valandų (val.)'],
  ['d. d.', 'darbo dienų (d. d.)'],
  ['d.', 'dienų (d.)'],
] as const;

type Term = { from: string; to: string; unit: string };

function parseTerm(s: string): Term {
  const m = s.trim().match(/^(\d+)\s*(?:[–—-]\s*(\d+))?\s*(.*)$/);
  const unit = m?.[3]?.trim() ?? '';
  return { from: m?.[1] ?? '72', to: m?.[2] ?? '', unit: UNITS.some(([u]) => u === unit) ? unit : 'val.' };
}
const formatTerm = (t: Term) => `${t.from}${t.to ? `–${t.to}` : ''} ${t.unit}`;
const digits = (v: string) => v.replace(/\D/g, '').slice(0, 4);

export function SiteSettings() {
  const [f, setF] = useState<S>(DEFAULT_SITE_SETTINGS);
  const [term, setTerm] = useState<Term>(parseTerm(DEFAULT_SITE_SETTINGS.response_time));
  const [custom, setCustom] = useState(false);
  const [saving, setSaving] = useState(false);

  function load(d: S) { setF(d); setTerm(parseTerm(d.response_time)); setCustom(!!d.badge_3.trim()); }
  useEffect(() => { supabase.from('site_settings').select('response_time,badge_1,badge_2,badge_3,badge_4,post_payment_info').maybeSingle().then(({ data }) => { if (data) load(data); }); }, []);

  const responseTime = formatTerm(term);
  const preview = { ...f, response_time: responseTime, badge_3: custom ? f.badge_3 : '' };

  async function save() {
    if (!term.from || (term.to && Number(term.to) <= Number(term.from))) { toast.error('Patikrinkite terminą: „Iki“ turi būti didesnis už „Nuo“.'); return; }
    const v = { response_time: responseTime, badge_1: f.badge_1.trim(), badge_2: f.badge_2.trim(), badge_3: custom ? f.badge_3.trim() : '', badge_4: f.badge_4.trim(), post_payment_info: f.post_payment_info.trim() };
    if (!v.badge_1 || !v.badge_2 || !v.badge_4 || (custom && !v.badge_3)) { toast.error('Užpildykite visų kortelių tekstus.'); return; }
    setSaving(true);
    const { data, error } = await supabase.from('site_settings').update({ ...v, updated_at: new Date().toISOString() }).eq('id', true).select('id');
    setSaving(false);
    if (error || !data?.length) toast.error('Nepavyko išsaugoti.'); else { load(v); toast.success('Išsaugota.'); }
  }

  const text = (k: 'badge_1' | 'badge_2' | 'badge_4', label: string) => (
    <div className="space-y-1"><Label htmlFor={`ss-${k}`}>{label}</Label>
      <Input id={`ss-${k}`} maxLength={80} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></div>
  );

  return <section className="rounded-lg border p-4 space-y-4">
    <div>
      <h3 className="font-semibold">Titulinis ir terminai</h3>
      <p className="text-xs text-muted-foreground">Kortelės išdėstytos ta pačia tvarka, kaip rodomos tituliniame puslapyje.</p>
    </div>
    {text('badge_1', 'Kortelė 1')}
    {text('badge_2', 'Kortelė 2')}

    <div className="space-y-3 rounded-md border bg-muted/30 p-3">
      <Label className="font-semibold">Kortelė 3 — atsakymo terminas (su laikroduku)</Label>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1"><Label htmlFor="ss-from">Nuo</Label>
          <Input id="ss-from" inputMode="numeric" value={term.from} onChange={e => setTerm({ ...term, from: digits(e.target.value) })} /></div>
        <div className="space-y-1"><Label htmlFor="ss-to">Iki (neprivaloma)</Label>
          <Input id="ss-to" inputMode="numeric" value={term.to} onChange={e => setTerm({ ...term, to: digits(e.target.value) })} /></div>
        <div className="space-y-1"><Label htmlFor="ss-unit">Vienetas</Label>
          <select id="ss-unit" className="h-9 w-full rounded-md border bg-background px-3 text-sm" value={term.unit} onChange={e => setTerm({ ...term, unit: e.target.value })}>
            {UNITS.map(([u, l]) => <option key={u} value={u}>{l}</option>)}
          </select></div>
      </div>
      <p className="text-xs text-muted-foreground">Šis terminas taip pat naudojamas 3 žingsnyje, po apmokėjimo, kliento laiške ir taisyklėse: „per {responseTime}“.</p>
      <div className="space-y-1"><Label htmlFor="ss-badge3">Kortelėje rodoma</Label>
        {custom
          ? <Input id="ss-badge3" maxLength={80} value={f.badge_3} onChange={e => setF({ ...f, badge_3: e.target.value })} placeholder={`Atsakymas per ${responseTime}`} />
          : <Input id="ss-badge3" readOnly disabled value={timeBadge(preview)} />}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={custom} onChange={e => { setCustom(e.target.checked); if (e.target.checked && !f.badge_3) setF({ ...f, badge_3: `Atsakymas per ${responseTime}` }); }} />
        Noriu įvesti savo tekstą vietoje automatinio
      </label>
    </div>

    {text('badge_4', 'Kortelė 4')}
    <div className="space-y-2">
      <Label htmlFor="ss-post-payment">Papildoma informacija po apmokėjimo</Label>
      <Textarea id="ss-post-payment" rows={6} value={f.post_payment_info} onChange={e => setF({ ...f, post_payment_info: e.target.value })} />
      <div className="flex flex-wrap items-center gap-2"><Button type="button" variant="outline" size="sm" onClick={() => setF({ ...f, post_payment_info: DEFAULT_POST_PAYMENT_INFO })}>Įkelti standartinį tekstą</Button><p className="text-xs text-muted-foreground">Palikus tuščią, klientas mato standartinį tekstą. Terminas pridedamas automatiškai.</p></div>
      <div className="rounded-md border bg-muted/30 p-4 text-left text-sm leading-relaxed text-muted-foreground">
        <p className="mb-2 text-xs font-medium uppercase text-foreground">Kliento matomas vaizdas po apmokėjimo</p>
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-foreground">Kas vyksta toliau?</h2>
          <p className="whitespace-pre-wrap break-words">{f.post_payment_info.trim() || DEFAULT_POST_PAYMENT_INFO}</p>
          <p className="flex items-start gap-2 font-medium text-foreground"><Clock3 className="mt-0.5 h-4 w-4 shrink-0" /><span>Ataskaitą pateiksime per {responseTime.trim().replace(/\.+$/, '')}.</span></p>
        </div>
        <div className="mt-6 border-t pt-5">
          <p>Būsite automatiškai nukreipti į pradžią po <span className="inline-block w-9 font-mono text-foreground">15 s</span>.</p>
        </div>
      </div>
    </div>
    <div className="flex gap-2"><Button onClick={save} disabled={saving}>{saving ? 'Saugoma…' : 'Išsaugoti'}</Button><Button variant="outline" onClick={() => load(DEFAULT_SITE_SETTINGS)}>Atkurti numatytuosius</Button></div>
  </section>;
}
