import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type SiteSettings = { response_time: string; badge_1: string; badge_2: string; badge_3: string; badge_4: string; post_payment_info: string };
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  response_time: '72–96 val.',
  badge_1: 'Tikrina specialistai, ne algoritmai',
  badge_2: 'Rizikų ir statybos ribojimų įvertinimas',
  badge_3: '',
  badge_4: 'Interaktyvi ekspertų ataskaita',
  post_payment_info: '',
};
/** Third badge falls back to the response time sentence when left empty. */
export const timeBadge = (s: SiteSettings) => s.badge_3.trim() || `Atsakymas per ${s.response_time}`;

export function useSiteSettings() {
  const [s, setS] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  useEffect(() => {
    supabase.from('site_settings').select('response_time,badge_1,badge_2,badge_3,badge_4,post_payment_info').maybeSingle()
      .then(({ data }) => { if (data) setS({ ...DEFAULT_SITE_SETTINGS, ...data }); });
  }, []);
  return s;
}
