import { useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const UNIDADES_RAPIDAS = ["g", "kg", "ml", "l", "C. de sopa", "C. de sobremesa", "Xícara", "Unidade"] as const;

const normalizar = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();

/** Chip correspondente ao valor (ignora maiúsculas/acentos: "xicara" → "Xícara"), se houver. */
const chipDe = (valor: string) => UNIDADES_RAPIDAS.find((u) => normalizar(u) === normalizar(valor));

interface Props {
  indice: number;
  valor: string;
  onChange: (unidade: string) => void;
}

/**
 * Unidade do ingrediente: chips de unidades comuns + campo livre.
 * O campo livre guarda o próprio texto, para que digitar "garrafa" não seja
 * confundido com o chip "g" no meio da digitação.
 */
export function SeletorUnidade({ indice, valor, onChange }: Props) {
  const [personalizada, setPersonalizada] = useState(() => (chipDe(valor) ? "" : valor));

  // Valor mudou por fora (ex.: ingrediente acima removido): ressincroniza o campo livre.
  const [valorAnterior, setValorAnterior] = useState(valor);
  if (valor !== valorAnterior) {
    setValorAnterior(valor);
    if (valor !== personalizada) setPersonalizada(chipDe(valor) ? "" : valor);
  }

  const ativo = personalizada ? undefined : chipDe(valor);

  return (
    <div className="flex flex-col gap-2" role="group" aria-label={`Unidade do ingrediente ${indice + 1}`}>
      <div className="flex flex-wrap gap-1.5">
        {UNIDADES_RAPIDAS.map((u) => {
          const selecionado = ativo === u;
          return (
            <button
              key={u}
              type="button"
              aria-pressed={selecionado}
              onClick={() => {
                setPersonalizada("");
                onChange(selecionado ? "" : u);
              }}
              className={cn(
                "h-10 rounded-full border-2 px-3.5 text-sm font-semibold outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.97]",
                selecionado
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-card text-foreground hover:border-primary/50 hover:bg-secondary",
              )}
            >
              {u}
            </button>
          );
        })}
      </div>
      <Input
        aria-label={`Outra unidade do ingrediente ${indice + 1}`}
        placeholder="Outra unidade..."
        value={personalizada}
        onChange={(e) => {
          setPersonalizada(e.target.value);
          onChange(e.target.value);
        }}
        className={cn("h-10 text-sm", personalizada && "border-primary")}
      />
    </div>
  );
}
