import { Clock, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatarNumero } from "@/lib/escala";
import { formatarTempo } from "@/lib/utils";
import type { Receita } from "@/lib/types";

interface Props {
  receita: Pick<Receita, "tempoPreparoMinutos" | "porcoes">;
  /** Multiplicador de rendimento (só afeta a exibição das porções). */
  fator?: number;
}

export function ReceitaMeta({ receita, fator = 1 }: Props) {
  const tempo = formatarTempo(receita.tempoPreparoMinutos);
  if (!tempo && !receita.porcoes) return null;
  const porcoes = receita.porcoes ? receita.porcoes * fator : 0;
  return (
    <div className="flex flex-wrap gap-2">
      {tempo && (
        <Badge>
          <Clock /> {tempo}
        </Badge>
      )}
      {porcoes > 0 && (
        <Badge variant={fator === 1 ? "secondary" : "default"} className="transition-colors duration-150">
          <Users /> {formatarNumero(porcoes, true)} {porcoes <= 1 ? "porção" : "porções"}
        </Badge>
      )}
    </div>
  );
}
