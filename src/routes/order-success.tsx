import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { confirmPayment } from "@/lib/payments.functions";
import { useSiteSettings } from "@/lib/site-settings";
import { PaymentSuccessContent } from '@/components/PaymentSuccessContent';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute("/order-success")({
  validateSearch: (s: Record<string, unknown>) => ({ "order-token": typeof s["order-token"] === "string" ? s["order-token"] : "" }),
  head: () => ({
    meta: [
      { title: "Mokėjimas gautas | padeliok.lt" },
      { name: "description", content: "Jūsų užsakymo apmokėjimo patvirtinimas." },
      { property: "og:title", content: "Mokėjimas gautas | padeliok.lt" },
      { property: "og:description", content: "Jūsų užsakymo apmokėjimo patvirtinimas." },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Success,
});

function Success() {
  const token = Route.useSearch()["order-token"];
  const confirm = useServerFn(confirmPayment);
  const navigate = useNavigate();
  const site = useSiteSettings();
  const [state, setState] = useState<{ order?: string; error?: string }>({});
  const returnHome = useCallback(() => { void navigate({ to: '/' }); }, [navigate]);
  useEffect(() => {
    if (!token) return setState({ error: "Trūksta mokėjimo patvirtinimo." });
    confirm({ data: { token } }).then((r) => {
      if (!r.ok) return setState({ error: r.message });
      if (r.status !== "PAID") return void navigate({ to: "/order-cancel", search: { order: r.orderNumber } });
      setState({ order: r.orderNumber });
    });
  }, [token]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-xl text-center">
        {state.order ? (
          <PaymentSuccessContent orderNumber={state.order} responseTime={site.response_time} information={site.post_payment_info} onReturn={returnHome} />
        ) : state.error ? (
          <>
            <h1 className="font-display text-2xl font-bold">Nepavyko patvirtinti mokėjimo</h1>
            <p className="mt-2 text-sm text-destructive">{state.error}</p>
          </>
        ) : (
          <p className="inline-flex items-center gap-2 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" />Tikriname mokėjimą…</p>
        )}
        {!state.order && <Button asChild className="mt-6"><Link to="/">Grįžti į pradžią</Link></Button>}
      </div>
    </main>
  );
}
