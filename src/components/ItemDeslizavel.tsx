import { useLayoutEffect, useRef } from "react";
import { animate, motion, useDragControls, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";

const CAMPOS = "input, textarea, select";

interface Props {
  /** Nome lido por leitores de tela, ex.: "ingrediente 2". */
  nome: string;
  onApagar: () => void;
  /** Item recém-adicionado: rola a página junto com o crescimento do card. */
  acompanhar?: boolean;
  children: React.ReactNode;
}

/** Card que abre e fecha com animação e é apagado ao deslizar para a direita. Use dentro de AnimatePresence. */
export function ItemDeslizavel({ nome, onApagar, acompanhar = false, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const observador = useRef<ResizeObserver | null>(null);
  const controles = useDragControls();
  const x = useMotionValue(0);
  const opacidadeFundo = useTransform(x, [0, 8], [0, 1]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !acompanhar) return;
    let altura = 0;
    const obs = new ResizeObserver(() => {
      window.scrollBy(0, el.offsetHeight - altura);
      altura = el.offsetHeight;
    });
    obs.observe(el);
    observador.current = obs;
    return () => obs.disconnect();
    // Só vale para a entrada do item.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function iniciarArraste(e: React.PointerEvent) {
    // Com mouse, arrastar dentro de um campo continua selecionando o texto.
    if (e.pointerType === "mouse" && (e.target as Element).closest(CAMPOS)) return;
    controles.start(e);
  }

  async function aoSoltar(_: unknown, { offset, velocity }: PanInfo) {
    const largura = ref.current?.offsetWidth ?? window.innerWidth;
    const longe = offset.x > largura * 0.4;
    const rapido = offset.x > 60 && velocity.x > 500;
    if (!longe && !rapido) return;
    await animate(x, largura, { duration: 0.18, ease: "easeOut" });
    onApagar();
  }

  return (
    <motion.div
      ref={ref}
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      onAnimationComplete={() => observador.current?.disconnect()}
      className="-mx-4 overflow-hidden px-4"
    >
      <div className="relative mb-3">
        <motion.div
          style={{ opacity: opacidadeFundo }}
          className="absolute inset-0 flex items-center gap-2 rounded-2xl bg-destructive px-5 font-semibold text-white"
          aria-hidden
        >
          <Trash2 className="size-6" /> Apagar
        </motion.div>
        <motion.div
          drag="x"
          dragControls={controles}
          dragListener={false}
          dragDirectionLock
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={{ left: 0, right: 1 }}
          onPointerDown={iniciarArraste}
          onDragEnd={aoSoltar}
          style={{ x, touchAction: "pan-y" }}
          className="relative"
        >
          {/* Campos com rolagem própria (textarea) não herdam o touch-action do card. */}
          <Card className="gap-3 p-4 [&_input]:touch-pan-y [&_select]:touch-pan-y [&_textarea]:touch-pan-y">
            {children}
            {/* Alternativa ao gesto para teclado e leitor de tela: só aparece com foco. */}
            <button type="button" onClick={onApagar} className="sr-only font-semibold text-destructive focus:not-sr-only">
              Apagar {nome}
            </button>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
