import { useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from "lucide-react";
import { CampoFoto } from "@/components/CampoFoto";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SeletorUnidade } from "@/components/SeletorUnidade";
import type { Ingrediente, Passo, ReceitaInput } from "@/lib/types";

export const receitaVazia = (): ReceitaInput => ({
  titulo: "",
  descricao: "",
  ingredientes: [{ nome: "", quantidade: "", unidade: "" }],
  passos: [{ ordem: 1, instrucao: "" }],
});

const numeroOuUndefined = (v: string) => (v.trim() === "" ? undefined : Math.max(0, Number(v)));

/** Remove linhas vazias, renumera passos e limpa campos opcionais. */
function normalizar(r: ReceitaInput): ReceitaInput {
  return {
    titulo: r.titulo.trim(),
    descricao: r.descricao?.trim() || undefined,
    tempoPreparoMinutos: r.tempoPreparoMinutos || undefined,
    porcoes: r.porcoes || undefined,
    foto: r.foto,
    ingredientes: r.ingredientes
      .filter((i) => i.nome.trim())
      .map((i) => ({ nome: i.nome.trim(), quantidade: i.quantidade.trim(), unidade: i.unidade.trim() })),
    passos: r.passos
      .filter((p) => p.instrucao.trim())
      .map((p, idx) => ({ ordem: idx + 1, instrucao: p.instrucao.trim(), dica: p.dica?.trim() || undefined })),
  };
}

interface Props {
  inicial: ReceitaInput;
  textoSalvar: string;
  onSalvar: (dados: ReceitaInput) => Promise<void>;
}

export function ReceitaForm({ inicial, textoSalvar, onSalvar }: Props) {
  const [r, setR] = useState<ReceitaInput>(() => ({
    ...inicial,
    ingredientes: inicial.ingredientes.length ? inicial.ingredientes : receitaVazia().ingredientes,
    passos: inicial.passos.length ? inicial.passos : receitaVazia().passos,
  }));
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const setIng = (i: number, campo: keyof Ingrediente, v: string) =>
    setR((s) => ({ ...s, ingredientes: s.ingredientes.map((x, j) => (j === i ? { ...x, [campo]: v } : x)) }));
  const setPasso = (i: number, campo: keyof Omit<Passo, "ordem">, v: string) =>
    setR((s) => ({ ...s, passos: s.passos.map((x, j) => (j === i ? { ...x, [campo]: v } : x)) }));
  const moverPasso = (i: number, d: -1 | 1) =>
    setR((s) => {
      const p = [...s.passos];
      [p[i], p[i + d]] = [p[i + d], p[i]];
      return { ...s, passos: p };
    });

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const dados = normalizar(r);
    if (!dados.titulo) return setErro("Dê um título para a receita.");
    if (!dados.ingredientes.length) return setErro("Adicione pelo menos um ingrediente.");
    if (!dados.passos.length) return setErro("Adicione pelo menos um passo.");
    setErro(null);
    setSalvando(true);
    try {
      await onSalvar(dados);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-6 pb-28">
      <Card>
        <CampoFoto foto={r.foto} onChange={(foto) => setR((s) => ({ ...s, foto }))} />
        <div className="flex flex-col gap-2">
          <Label htmlFor="titulo">Título</Label>
          <Input id="titulo" value={r.titulo} onChange={(e) => setR({ ...r, titulo: e.target.value })} placeholder="Ex.: Bolo de cenoura" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="descricao">Descrição (opcional)</Label>
          <Textarea id="descricao" value={r.descricao ?? ""} onChange={(e) => setR({ ...r, descricao: e.target.value })} rows={2} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="tempo">Tempo (min)</Label>
            <Input
              id="tempo"
              type="number"
              inputMode="numeric"
              min={0}
              value={r.tempoPreparoMinutos ?? ""}
              onChange={(e) => setR({ ...r, tempoPreparoMinutos: numeroOuUndefined(e.target.value) })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="porcoes">Porções</Label>
            <Input
              id="porcoes"
              type="number"
              inputMode="numeric"
              min={0}
              value={r.porcoes ?? ""}
              onChange={(e) => setR({ ...r, porcoes: numeroOuUndefined(e.target.value) })}
            />
          </div>
        </div>
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-extrabold">Ingredientes</h2>
        {r.ingredientes.map((ing, i) => (
          <Card key={i} className="gap-3 p-4">
            <div className="flex items-center gap-2">
              <Input
                aria-label={`Ingrediente ${i + 1}`}
                placeholder="Ingrediente"
                value={ing.nome}
                onChange={(e) => setIng(i, "nome", e.target.value)}
                className="min-w-0 flex-1"
              />
              <Input
                aria-label={`Quantidade do ingrediente ${i + 1}`}
                placeholder="Qtd."
                inputMode="decimal"
                value={ing.quantidade}
                onChange={(e) => setIng(i, "quantidade", e.target.value)}
                className="w-20 shrink-0 px-3 text-center"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0"
                aria-label={`Remover ingrediente ${i + 1}`}
                onClick={() => setR((s) => ({ ...s, ingredientes: s.ingredientes.filter((_, j) => j !== i) }))}
              >
                <Trash2 className="text-destructive" />
              </Button>
            </div>
            <SeletorUnidade indice={i} valor={ing.unidade} onChange={(v) => setIng(i, "unidade", v)} />
          </Card>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => setR((s) => ({ ...s, ingredientes: [...s.ingredientes, { nome: "", quantidade: "", unidade: "" }] }))}
        >
          <Plus /> Ingrediente
        </Button>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-extrabold">Modo de preparo</h2>
        {r.passos.map((p, i) => (
          <Card key={i} className="gap-3 p-4">
            <div className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">{i + 1}</span>
              <span className="flex-1" />
              <Button type="button" variant="ghost" size="icon" aria-label="Subir passo" disabled={i === 0} onClick={() => moverPasso(i, -1)}>
                <ArrowUp />
              </Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Descer passo" disabled={i === r.passos.length - 1} onClick={() => moverPasso(i, 1)}>
                <ArrowDown />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Remover passo"
                onClick={() => setR((s) => ({ ...s, passos: s.passos.filter((_, j) => j !== i) }))}
              >
                <Trash2 className="text-destructive" />
              </Button>
            </div>
            <Textarea aria-label={`Instrução do passo ${i + 1}`} placeholder="O que fazer neste passo" value={p.instrucao} onChange={(e) => setPasso(i, "instrucao", e.target.value)} rows={3} />
            <Input aria-label="Dica" placeholder="Dica (opcional)" value={p.dica ?? ""} onChange={(e) => setPasso(i, "dica", e.target.value)} />
          </Card>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => setR((s) => ({ ...s, passos: [...s.passos, { ordem: s.passos.length + 1, instrucao: "" }] }))}
        >
          <Plus /> Passo
        </Button>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-3 backdrop-blur pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-2xl flex-col gap-2">
          {erro && (
            <p className="text-center font-semibold text-destructive" role="alert">
              {erro}
            </p>
          )}
          <Button type="submit" size="lg" disabled={salvando}>
            {salvando && <Loader2 className="animate-spin" />}
            {textoSalvar}
          </Button>
        </div>
      </div>
    </form>
  );
}
