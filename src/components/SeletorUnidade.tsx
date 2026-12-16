import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { UNIDADES, unidadeConhecida } from "@/lib/unidades";

const OUTRA = "__outra__";

interface Props {
  indice: number;
  valor: string;
  onChange: (unidade: string) => void;
  /** Campo exibido à esquerda do dropdown, na mesma linha. */
  children?: React.ReactNode;
}

/** Unidade do ingrediente: dropdown nativo; "Outra unidade…" abre um campo livre logo abaixo. */
export function SeletorUnidade({ indice, valor, onChange, children }: Props) {
  // Guardado à parte para que digitar "g" a caminho de "garrafa" não feche o campo livre.
  const [outra, setOutra] = useState(() => valor.trim() !== "" && !unidadeConhecida(valor));

  function escolher(opcao: string) {
    setOutra(opcao === OUTRA);
    onChange(opcao === OUTRA ? "" : opcao);
  }

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-2">
        {children}
        <div className="relative min-w-0 flex-1">
          <select
            aria-label={`Unidade do ingrediente ${indice + 1}`}
            value={outra ? OUTRA : (unidadeConhecida(valor) ?? "")}
            onChange={(e) => escolher(e.target.value)}
            className="h-12 w-full appearance-none truncate rounded-xl border-2 border-input bg-card pr-10 pl-4 text-base outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30"
          >
            <option value="">Sem unidade</option>
            {UNIDADES.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
            <option value={OUTRA}>Outra unidade…</option>
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
        </div>
      </div>
      <AnimatePresence initial={false}>
        {outra && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="-mx-1 overflow-hidden px-1"
          >
            <Input
              aria-label={`Outra unidade do ingrediente ${indice + 1}`}
              placeholder="Qual unidade? Ex.: lata"
              value={valor}
              onChange={(e) => onChange(e.target.value)}
              className="mt-2 mb-1"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
