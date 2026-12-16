import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, ImageUp, Loader2, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Erro } from "@/components/Estados";
import { ReceitaForm, receitaVazia } from "@/components/ReceitaForm";
import { Topo } from "@/components/Topo";
import { api, TIPOS_IMAGEM } from "@/lib/api";
import type { ReceitaInput } from "@/lib/types";

type Etapa = { tipo: "escolher" } | { tipo: "lendo"; preview: string } | { tipo: "revisar"; rascunho: ReceitaInput; deImagem: boolean };

const fade = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 }, transition: { duration: 0.2 } };

export default function NovaReceita() {
  const navigate = useNavigate();
  const [etapa, setEtapa] = useState<Etapa>({ tipo: "escolher" });
  const [erro, setErro] = useState<string | null>(null);
  const galeriaRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  async function aoEscolherArquivo(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    e.target.value = "";
    if (!arquivo) return;
    if (!TIPOS_IMAGEM.includes(arquivo.type)) return setErro("Formato não suportado. Envie uma imagem JPEG, PNG ou WEBP.");
    if (arquivo.size > 10 * 1024 * 1024) return setErro("Imagem muito grande (limite de 10 MB).");
    setErro(null);
    const preview = URL.createObjectURL(arquivo);
    setEtapa({ tipo: "lendo", preview });
    try {
      const rascunho = await api.importarImagem(arquivo);
      setEtapa({ tipo: "revisar", rascunho: { ...receitaVazia(), ...rascunho }, deImagem: true });
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não consegui ler a imagem.");
      setEtapa({ tipo: "escolher" });
    } finally {
      URL.revokeObjectURL(preview);
    }
  }

  async function salvar(dados: ReceitaInput) {
    const criada = await api.criar(dados);
    navigate(`/receitas/${criada.id}`, { replace: true });
  }

  return (
    <div className="min-h-dvh">
      <Topo titulo={etapa.tipo === "revisar" ? "Revisar receita" : "Nova receita"} voltarPara="/" />
      <main className="mx-auto max-w-2xl px-4 pt-5">
        <AnimatePresence mode="wait">
          {etapa.tipo === "escolher" && (
            <motion.div key="escolher" {...fade} className="flex flex-col gap-4">
              <p className="text-lg text-muted-foreground">Tire uma foto ou envie um print da receita. A gente lê e organiza para você revisar.</p>
              {erro && <Erro mensagem={erro} />}
              <input ref={cameraRef} type="file" accept={TIPOS_IMAGEM.join(",")} capture="environment" hidden onChange={aoEscolherArquivo} />
              <input ref={galeriaRef} type="file" accept={TIPOS_IMAGEM.join(",")} hidden onChange={aoEscolherArquivo} />
              <Button size="xl" onClick={() => cameraRef.current?.click()}>
                <Camera /> Tirar foto
              </Button>
              <Button size="xl" variant="outline" onClick={() => galeriaRef.current?.click()}>
                <ImageUp /> Enviar print
              </Button>
              <div className="my-2 flex items-center gap-3 text-muted-foreground">
                <span className="h-px flex-1 bg-border" /> ou <span className="h-px flex-1 bg-border" />
              </div>
              <Button size="lg" variant="ghost" onClick={() => setEtapa({ tipo: "revisar", rascunho: receitaVazia(), deImagem: false })}>
                <PenLine /> Digitar manualmente
              </Button>
            </motion.div>
          )}

          {etapa.tipo === "lendo" && (
            <motion.div key="lendo" {...fade} className="flex flex-col items-center gap-5 py-6">
              <Card className="w-full overflow-hidden p-0">
                <img src={etapa.preview} alt="Imagem enviada" className="max-h-80 w-full object-contain bg-muted" />
              </Card>
              <Loader2 className="size-10 animate-spin text-primary" />
              <p className="text-lg font-semibold">Lendo a receita…</p>
            </motion.div>
          )}

          {etapa.tipo === "revisar" && (
            <motion.div key="revisar" {...fade}>
              {etapa.deImagem && (
                <p className="mb-4 rounded-xl bg-accent/60 p-4 text-accent-foreground">Confira se está tudo certo antes de salvar. Você pode corrigir qualquer campo.</p>
              )}
              <ReceitaForm inicial={etapa.rascunho} textoSalvar="Salvar receita" onSalvar={salvar} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
