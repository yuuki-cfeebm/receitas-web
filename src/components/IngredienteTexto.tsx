import type { Ingrediente } from "@/lib/types";

/** "<b>1 1/2 Xícara</b> farinha" — quantidade e unidade em destaque. */
export function IngredienteTexto({ ingrediente: i }: { ingrediente: Ingrediente }) {
  const medida = [i.quantidade, i.unidade].filter((s) => s.trim()).join(" ");
  return (
    <>
      {medida && <strong className="font-bold">{medida} </strong>}
      {i.nome}
    </>
  );
}
