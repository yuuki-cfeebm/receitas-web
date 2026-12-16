import { motion } from "framer-motion";
import { FATORES } from "@/lib/escala";
import { cn } from "@/lib/utils";

interface Props {
  fator: number;
  onChange: (fator: number) => void;
}

/** Chips de multiplicador da receita (0,5x … 3x). Não altera os dados salvos. */
export function SeletorEscala({ fator, onChange }: Props) {
  return (
    <div role="radiogroup" aria-label="Rendimento da receita" className="grid grid-cols-5 gap-1 rounded-2xl bg-secondary p-1">
      {FATORES.map((f) => {
        const ativo = f.valor === fator;
        return (
          <button
            key={f.valor}
            type="button"
            role="radio"
            aria-checked={ativo}
            onClick={() => onChange(f.valor)}
            className={cn(
              "relative flex min-h-14 flex-col items-center justify-center rounded-xl px-1 outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/50",
              ativo ? "text-primary-foreground" : "text-secondary-foreground hover:bg-background/60",
            )}
          >
            {ativo && (
              <motion.span
                layoutId="escala-ativa"
                className="absolute inset-0 rounded-xl bg-primary shadow-sm"
                transition={{ duration: 0.2, ease: "easeOut" }}
              />
            )}
            <span className="relative text-lg font-extrabold leading-none">{f.rotulo}</span>
            {f.descricao && <span className={cn("relative mt-0.5 text-xs font-semibold", ativo ? "opacity-90" : "text-muted-foreground")}>{f.descricao}</span>}
          </button>
        );
      })}
    </div>
  );
}
