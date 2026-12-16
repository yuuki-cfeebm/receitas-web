import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Pencil, Play, Trash2, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Carregando, Erro } from "@/components/Estados";
import { FotoReceita } from "@/components/FotoReceita";
import { IngredienteTexto } from "@/components/IngredienteTexto";
import { ReceitaMeta } from "@/components/ReceitaMeta";
import { SeletorEscala } from "@/components/SeletorEscala";
import { Topo } from "@/components/Topo";
import { useAsync } from "@/hooks/useAsync";
import { useSpeech } from "@/hooks/useSpeech";
import { api } from "@/lib/api";
import { escalarIngredientes, lerFator } from "@/lib/escala";
import { textoIngrediente } from "@/lib/fala";

export default function DetalheReceita() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: r, error, loading, recarregar } = useAsync(() => api.obter(id), [id]);
  const [marcados, setMarcados] = useState<Set<number>>(new Set());
  const [params, setParams] = useSearchParams();
  const fator = lerFator(params.get("escala"));
  const ingredientes = useMemo(() => escalarIngredientes(r?.ingredientes ?? [], fator), [r, fator]);
  const sufixoEscala = fator === 1 ? "" : `?escala=${fator}`;

  const mudarFator = (novo: number) => {
    fala.parar();
    setParams(novo === 1 ? {} : { escala: String(novo) }, { replace: true });
  };
  const [removendo, setRemovendo] = useState(false);
  const fala = useSpeech();

  const alternar = (i: number) =>
    setMarcados((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  async function remover() {
    setRemovendo(true);
    try {
      await api.remover(id);
      navigate("/", { replace: true });
    } catch {
      setRemovendo(false);
    }
  }

  return (
    <div className="min-h-dvh">
      <Topo
        titulo={r?.titulo ?? "Receita"}
        voltarPara="/"
        acoes={
          r && (
            <>
              <Button asChild variant="ghost" size="icon" aria-label="Editar receita">
                <Link to={`/receitas/${id}/editar`}>
                  <Pencil />
                </Link>
              </Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Excluir receita">
                    <Trash2 className="text-destructive" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Excluir receita?</DialogTitle>
                    <DialogDescription>“{r.titulo}” será removida e não poderá ser recuperada.</DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Cancelar</Button>
                    </DialogClose>
                    <Button variant="destructive" onClick={remover} disabled={removendo}>
                      Excluir
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </>
          )
        }
      />

      <main className="mx-auto max-w-2xl px-4 pt-5 pb-32">
        {loading && <Carregando />}
        {error && <Erro mensagem={error} onTentar={recarregar} />}
        {r && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              {r.foto && <FotoReceita foto={r.foto} className="size-48 rounded-2xl" />}
              <h2 className="text-3xl font-extrabold leading-tight">{r.titulo}</h2>
              {r.descricao && <p className="text-lg text-muted-foreground">{r.descricao}</p>}
              <ReceitaMeta receita={r} fator={fator} />
            </div>

            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-extrabold">Ingredientes</h3>
                {fala.suportado && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      fala.falando ? fala.parar() : fala.falar(`Ingredientes: ${ingredientes.map(textoIngrediente).join(". ")}.`)
                    }
                  >
                    <Volume2 /> {fala.falando ? "Parar" : "Ouvir"}
                  </Button>
                )}
              </div>
              <SeletorEscala fator={fator} onChange={mudarFator} />
              <Card className="gap-0 p-2">
                <ul>
                  {ingredientes.map((ing, i) => (
                    <li key={i}>
                      <label className="flex min-h-14 cursor-pointer items-center gap-4 rounded-xl px-3 py-2 hover:bg-secondary/60">
                        <Checkbox checked={marcados.has(i)} onCheckedChange={() => alternar(i)} />
                        <span className={`text-lg transition-opacity duration-150 ${marcados.has(i) ? "line-through opacity-50" : ""}`}>
                          <IngredienteTexto ingrediente={ing} />
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </Card>
            </section>

            <section className="flex flex-col gap-3">
              <h3 className="text-xl font-extrabold">Modo de preparo</h3>
              <ol className="flex flex-col gap-3">
                {[...r.passos]
                  .sort((a, b) => a.ordem - b.ordem)
                  .map((p) => (
                    <li key={p.ordem} className="flex gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary font-bold">{p.ordem}</span>
                      <div className="pt-1">
                        <p className="text-lg leading-relaxed">{p.instrucao}</p>
                        {p.dica && <p className="mt-1 text-muted-foreground">💡 {p.dica}</p>}
                      </div>
                    </li>
                  ))}
              </ol>
            </section>
          </div>
        )}
      </main>

      {r && r.passos.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-3 backdrop-blur pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto max-w-2xl">
            <Button asChild size="xl" className="w-full">
              <Link to={`/receitas/${id}/preparo${sufixoEscala}`}>
                <Play /> Começar a cozinhar
              </Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
