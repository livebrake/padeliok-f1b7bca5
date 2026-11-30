import { Button } from "@/components/ui/button";

/**
 * Shown instead of an endless "Įkeliama…" when a load fails, so a panel can
 * recover with one click instead of forcing the user to reopen the page.
 */
export function LoadError({ onRetry, label = "Nepavyko įkelti duomenų." }: { onRetry: () => void; label?: string }) {
  return (
    <div className="space-y-2 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm">
      <p className="font-medium text-destructive">{label}</p>
      <p className="text-muted-foreground">Ryšys su serveriu trumpai nutrūko. Bandykite dar kartą.</p>
      <Button size="sm" variant="outline" onClick={onRetry}>Bandyti dar kartą</Button>
    </div>
  );
}
