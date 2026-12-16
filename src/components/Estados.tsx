import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Carregando({ texto = "Carregando…" }: { texto?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground" role="status">
      <Loader2 className="size-10 animate-spin text-primary" />
      <p className="text-lg">{texto}</p>
    </div>
  );
}

export function Erro({ mensagem, onTentar }: { mensagem: string; onTentar?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-destructive/30 bg-destructive/5 p-6 text-center" role="alert">
      <AlertTriangle className="size-10 text-destructive" />
      <p className="text-lg font-semibold">{mensagem}</p>
      {onTentar && (
        <Button variant="outline" onClick={onTentar}>
          Tentar de novo
        </Button>
      )}
    </div>
  );
}
