import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { DEFAULT_SITE_SETTINGS, timeBadge, type SiteSettings as S } from '@/lib/site-settings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const FIELDS: [keyof S, string][] = [
  ['badge_1', 'Kortelė 1'], ['badge_2', 'Kortelė 2'], ['badge_3', 'Kortelė 3 (tuščia – „Atsakymas per [terminas]“)'], ['badge_4', 'Kortelė 4'],
];

export function SiteSettings() {
  const [f, setF] = useState<S>(DEFAULT_SITE_SETTINGS);
  const [saving, setSaving] = useState(false);
  useEffect(() => { supabase.from('site_settings').select('response_time,badge_1,badge_2,badge_3,badge_4').maybeSingle().then(({ data }) => { if (data) setF(data); }); }, []);
  async function save() {
    const v = { response_time: f.response_time.trim(), badge_1: f.badge_1.trim(), badge_2: f.badge_2.trim(), badge_3: f.badge_3.trim(), badge_4: f.badge_4.trim() };
    if (!v.response_time || !v.badge_1 || !v.badge_2 || !v.badge_4) { toast.error('Užpildykite terminą ir korteles 1, 2, 4.'); return; }
    setSaving(true);
    const { data, error } = await supabase.from('site_settings').update({ ...v, updated_at: new Date().toISOString() }).eq('id', true).select('id');
    setSaving(false);
    if (error || !data?.length) toast.error('Nepavyko išsaugoti.'); else { setF(v); toast.success('Išsaugota.'); }
  }
  return <section className="rounded-lg border p-4 space-y-3">
    <h3 className="font-semibold">Titulinis ir terminai</h3>
    <div className="space-y-1"><Label htmlFor="ss-time">Standartinis atsakymo terminas</Label><Input id="ss-time" maxLength={40} value={f.response_time} onChange={e => setF({ ...f, response_time: e.target.value })} placeholder="72–96 val." />
      <p className="text-xs text-muted-foreground">Naudojamas tituliniame, po apmokėjimo, kliento laiške ir taisyklėse.</p></div>
    {FIELDS.map(([k, l]) => <div key={k} className="space-y-1"><Label htmlFor={`ss-${k}`}>{l}</Label><Input id={`ss-${k}`} maxLength={80} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></div>)}
    <p className="text-sm text-muted-foreground">Kortelė 3 bus rodoma: „{timeBadge(f)}“</p>
    <div className="flex gap-2"><Button onClick={save} disabled={saving}>{saving ? 'Saugoma…' : 'Išsaugoti'}</Button><Button variant="outline" onClick={() => setF(DEFAULT_SITE_SETTINGS)}>Atkurti numatytuosius</Button></div>
  </section>;
}
