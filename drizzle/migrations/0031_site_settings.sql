CREATE TABLE IF NOT EXISTS public.site_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  response_time text NOT NULL DEFAULT '72–96 val.',
  badge_1 text NOT NULL DEFAULT 'Tikrina specialistai, ne algoritmai',
  badge_2 text NOT NULL DEFAULT 'Rizikų ir statybos ribojimų įvertinimas',
  badge_3 text NOT NULL DEFAULT '',
  badge_4 text NOT NULL DEFAULT 'Interaktyvi ekspertų ataskaita',
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.site_settings (id) VALUES (true) ON CONFLICT DO NOTHING;
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT UPDATE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone reads site settings" ON public.site_settings;
CREATE POLICY "Anyone reads site settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Super admin updates site settings" ON public.site_settings;
CREATE POLICY "Super admin updates site settings" ON public.site_settings FOR UPDATE TO authenticated
  USING ((SELECT public.team_access()) = 'super_admin') WITH CHECK ((SELECT public.team_access()) = 'super_admin');