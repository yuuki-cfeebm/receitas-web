import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, ListChecks, PartyPopper, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Carregando, Erro } from "@/components/Estados";
import { IngredienteTexto } from "@/components/IngredienteTexto";
import { useAsync } from "@/hooks/useAsync";
import { useSpeech } from "@/hooks/useSpeech";
import { useWakeLock } from "@/hooks/useWakeLock";
import { api } from "@/lib/api";
import { FATORES, escalarIngredientes, lerFator } from "@/lib/escala";
import { textoPasso } from "@/lib/fala";
import { cn } from "@/lib/utils";

const LIMIAR_SWIPE = 60;

export default function ModoPreparo() {
  const { id = "" } = useParams();
  const { data: r, error, loading, recarregar } = useAsync(() => api.obter(id), [id]);
  const passos = useMemo(() => [...(r?.passos ?? [])].sort((a, b) => a.ordem - b.ordem), [r]);
  const total = passos.length;
  const [params] = useSearchParams();
  const fator = lerFator(params.get("escala"));
  const ingredientes = useMemo(() => escalarIngredientes(r?.ingredientes ?? [], fator), [r, fator]);
  const voltarPara = `/receitas/${id}${fator === 1 ? "" : `?escala=${fator}`}`;

  // índice == total significa a tela final ("Bom apetite!")
  const [[indice, direcao], setPasso] = useState<[number, number]>([0, 0]);
  const [lerAuto, setLerAuto] = useState(() => localStorage.getItem("preparo:lerAuto") !== "0");
  const [marcados, setMarcados] = useState<Set<number>>(new Set());
  const fala = useSpeech();
  useWakeLock(true);

  const ir = useCallback(
    (d: -1 | 1) =>
      setPasso(([i]) => {
        const n = Math.min(Math.max(i + d, 0), total);
        return n === i ? [i, 0] : [n, d];
      }),
    [total],
  );

  const passoAtual = indice < total ? passos[indice] : undefined;
  const lerPasso = useCallback(() => passoAtual && fala.falar(textoPasso({ ...passoAtual, ordem: indice + 1 }, total)), [passoAtual, indice, total, fala]);

  // Leitura automática a cada troca de passo
  useEffect(() => {
    if (!lerAuto) return;
    if (passoAtual) lerPasso();
    else if (total && indice === total) fala.falar("Pronto! Bom apetite!");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indice, lerAuto, total]);

  useEffect(() => localStorage.setItem("preparo:lerAuto", lerAuto ? "1" : "0"), [lerAuto]);

  // Teclado / controles de mídia (ex.: fone bluetooth, teclado)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "PageDown") ir(1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") ir(-1);
      else if (e.key === " ") {
        e.preventDefault();
        if (fala.falando) fala.parar();
        else lerPasso();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ir, lerPasso, fala]);

  function aoArrastar(_: unknown, info: PanInfo) {
    if (info.offset.x < -LIMIAR_SWIPE || info.velocity.x < -400) ir(1);
    else if (info.offset.x > LIMIAR_SWIPE || info.velocity.x > 400) ir(-1);
  }

  if (loading) return <Carregando texto="Preparando a cozinha…" />;
  if (error || !r)
    return (
      <div className="p-4">
        <Erro mensagem={error ?? "Receita não encontrada"} onTentar={recarregar} />
      </div>
    );

  const progresso = total ? Math.min(indice + 1, total) / total : 0;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background pt-[env(safe-area-inset-top)]">
      {/* Topo */}
      <header className="flex items-center gap-2 px-3 py-2">
        <Button asChild variant="ghost" size="icon" aria-label="Sair do modo preparo">
          <Link to={voltarPara}>
            <X className="size-7" />
          </Link>
        </Button>
        <div className="flex-1">
          <p className="flex items-center justify-center gap-2 font-bold">
            <span className="truncate">{r.titulo}</span>
            {fator !== 1 && (
              <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-xs font-extrabold text-primary-foreground">
                {FATORES.find((x) => x.valor === fator)?.rotulo}
              </span>
            )}
          </p>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuenow={Math.round(progresso * 100)} aria-valuemin={0} aria-valuemax={100}>
            <motion.div className="h-full rounded-full bg-primary" animate={{ width: `${progresso * 100}%` }} transition={{ duration: 0.2 }} />
          </div>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Ver ingredientes">
              <ListChecks className="size-7" />
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Ingredientes</SheetTitle>
              <SheetDescription>{fator === 1 ? "Marque o que já separou." : `Quantidades ajustadas para ${FATORES.find((x) => x.valor === fator)?.rotulo}. Marque o que já separou.`}</SheetDescription>
            </SheetHeader>
            <ul className="-mx-2 overflow-y-auto">
              {ingredientes.map((ing, i) => (
                <li key={i}>
                  <label className="flex min-h-14 cursor-pointer items-center gap-4 rounded-xl px-2 py-2 hover:bg-secondary/60">
                    <Checkbox
                      checked={marcados.has(i)}
                      onCheckedChange={() =>
                        setMarcados((s) => {
                          const n = new Set(s);
                          if (n.has(i)) n.delete(i);
                          else n.add(i);
                          return n;
                        })
                      }
                    />
                    <span className={cn("text-lg", marcados.has(i) && "line-through opacity-50")}>
                      <IngredienteTexto ingrediente={ing} />
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </SheetContent>
        </Sheet>
      </header>

      {/* Passo atual */}
      <main className="relative flex flex-1 items-center overflow-hidden px-5">
        <AnimatePresence mode="popLayout" initial={false} custom={direcao}>
          <motion.div
            key={indice}
            custom={direcao}
            variants={{
              entrar: (d: number) => ({ x: d * 60, opacity: 0 }),
              centro: { x: 0, opacity: 1 },
              sair: (d: number) => ({ x: d * -60, opacity: 0 }),
            }}
            initial="entrar"
            animate="centro"
            exit="sair"
            transition={{ duration: 0.18, ease: "easeOut" }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={aoArrastar}
            className="mx-auto w-full max-w-2xl cursor-grab touch-pan-y select-none active:cursor-grabbing"
          >
            {passoAtual ? (
              <div className="flex flex-col gap-6">
                <span className="text-lg font-bold uppercase tracking-wide text-primary">
                  Passo {indice + 1} de {total}
                </span>
                <p className="text-[clamp(1.6rem,6vw,2.6rem)] font-bold leading-snug text-balance">{passoAtual.instrucao}</p>
                {passoAtual.dica && (
                  <Card className="flex-row items-start gap-3 border-accent bg-accent/40 p-4 text-lg text-accent-foreground">
                    <span aria-hidden>💡</span>
                    <span>{passoAtual.dica}</span>
                  </Card>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-5 text-center">
                <PartyPopper className="size-20 text-primary" />
                <p className="text-4xl font-extrabold">Bom apetite!</p>
                <p className="text-lg text-muted-foreground">Você concluiu todos os {total} passos.</p>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button size="lg" variant="outline" onClick={() => setPasso([0, -1])}>
                    <RotateCcw /> Recomeçar
                  </Button>
                  <Button asChild size="lg">
                    <Link to={voltarPara}>Voltar à receita</Link>
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Controles grandes */}
      <footer className="border-t bg-card px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <Button variant="secondary" size="xl" className="flex-1 px-2" onClick={() => ir(-1)} disabled={indice === 0} aria-label="Passo anterior">
            <ChevronLeft className="size-9" />
          </Button>
          {fala.suportado && (
            <div className="flex flex-col items-center gap-1">
              <Button
                variant={fala.falando ? "default" : "outline"}
                size="icon-lg"
                className="size-20 rounded-full"
                onClick={() => (fala.falando ? fala.parar() : lerPasso())}
                disabled={!passoAtual}
                aria-label={fala.falando ? "Parar leitura" : "Ler passo em voz alta"}
              >
                {fala.falando ? <VolumeX className="size-9" /> : <Volume2 className="size-9" />}
              </Button>
            </div>
          )}
          <Button size="xl" className="flex-1 px-2" onClick={() => ir(1)} disabled={indice >= total} aria-label={indice === total - 1 ? "Concluir" : "Próximo passo"}>
            {indice === total - 1 ? <span className="text-lg">Concluir</span> : <ChevronRight className="size-9" />}
          </Button>
        </div>
        {fala.suportado && (
          <label className="mx-auto mt-2 flex w-fit cursor-pointer items-center gap-3 py-1 text-muted-foreground">
            <Checkbox checked={lerAuto} onCheckedChange={(v) => setLerAuto(v === true)} className="size-6" />
            Ler cada passo automaticamente
          </label>
        )}
      </footer>
    </div>
  );
}
