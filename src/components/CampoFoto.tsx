import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { FotoReceita } from "@/components/FotoReceita";
import { Button } from "@/components/ui/button";
import { TIPOS_IMAGEM } from "@/lib/api";
import { prepararFoto } from "@/lib/foto";

interface Props {
  foto?: string;
  onChange: (foto: string | undefined) => void;
}

export function CampoFoto({ foto, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preparando, setPreparando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function aoEscolher(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    e.target.value = "";
    if (!arquivo) return;
    if (!TIPOS_IMAGEM.includes(arquivo.type)) return setErro("Formato não suportado. Envie uma imagem JPEG, PNG ou WEBP.");
    setErro(null);
    setPreparando(true);
    try {
      onChange(await prepararFoto(arquivo));
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não consegui preparar a imagem.");
    } finally {
      setPreparando(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold">Foto do prato (opcional)</span>
      <div className="flex items-center gap-4">
        <FotoReceita foto={foto} />
        <input ref={inputRef} type="file" accept={TIPOS_IMAGEM.join(",")} hidden onChange={aoEscolher} />
        <div className="flex min-w-0 flex-col items-start gap-2">
          <Button type="button" variant="outline" disabled={preparando} onClick={() => inputRef.current?.click()}>
            {preparando ? <Loader2 className="animate-spin" /> : <ImagePlus />}
            {foto ? "Trocar foto" : "Adicionar foto"}
          </Button>
          {foto && (
            <Button type="button" variant="ghost" disabled={preparando} onClick={() => onChange(undefined)}>
              <Trash2 className="text-destructive" /> Remover
            </Button>
          )}
        </div>
      </div>
      {erro && (
        <p className="font-semibold text-destructive" role="alert">
          {erro}
        </p>
      )}
    </div>
  );
}
