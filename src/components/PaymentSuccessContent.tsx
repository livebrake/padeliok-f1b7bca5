import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock3 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const DEFAULT_POST_PAYMENT_INFO = 'Užsakymo patvirtinimą ir sąskaitą faktūrą gausite nurodytu el. paštu. Jei laiško nerandate, patikrinkite šlamšto ir reklamų aplankus.\n\nSpecialistai įvertins jūsų sklypo galimybes ir apribojimus. Jei reikės papildomos informacijos, susisieksime el. paštu arba telefonu.';

type Props = {
  orderNumber: string;
  responseTime: string;
  information: string;
  onReturn: () => void;
};

export function PaymentSuccessContent({ orderNumber, responseTime, information, onReturn }: Props) {
  const [seconds, setSeconds] = useState(15);

  useEffect(() => {
    const timer = window.setInterval(() => setSeconds(value => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (seconds === 0) onReturn();
  }, [seconds, onReturn]);

  return <div className="w-full max-w-xl space-y-6 text-center">
    <CheckCircle2 className="mx-auto h-16 w-16 text-success" />
    <h1 className="font-display text-2xl font-bold">Ačiū! Mokėjimas gautas</h1>
    <div>
      <p className="text-sm text-muted-foreground">Užsakymo numeris</p>
      <p className="break-words font-display text-3xl font-bold">#{orderNumber}</p>
    </div>
    <div className="space-y-4 text-left text-sm leading-relaxed text-muted-foreground">
      <h2 className="text-base font-semibold text-foreground">Kas vyksta toliau?</h2>
      <p className="whitespace-pre-wrap break-words">{information.trim() || DEFAULT_POST_PAYMENT_INFO}</p>
      <p className="flex items-start gap-2 font-medium text-foreground"><Clock3 className="mt-0.5 h-4 w-4 shrink-0" /><span>Ataskaitą pateiksime per {responseTime.trim().replace(/\.+$/, '')}.</span></p>
    </div>
    <div className="space-y-3 border-t pt-5">
      <p className="text-sm text-muted-foreground">Būsite automatiškai nukreipti į pradžią po <span className="inline-block w-9 font-mono text-foreground">{seconds} s</span>.</p>
      <Button onClick={onReturn}><ArrowLeft />Grįžti į pradžią dabar</Button>
    </div>
  </div>;
}