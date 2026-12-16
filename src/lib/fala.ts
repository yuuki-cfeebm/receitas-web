import type { Ingrediente, Passo } from "./types";

/** Unidades abreviadas → como devem ser lidas. "" = não falar a unidade (ex.: "2 ovos"). */
const UNIDADES_FALADAS: Record<string, string> = {
  g: "gramas",
  kg: "quilos",
  ml: "mililitros",
  l: "litros",
  "c. de sopa": "colher de sopa",
  "c. de sobremesa": "colher de sobremesa",
  "c. de chá": "colher de chá",
  unidade: "",
  unidades: "",
  un: "",
  "un.": "",
};

const FRACOES_FALADAS: Record<string, string> = {
  "1/2": "meia",
  "1/3": "um terço",
  "2/3": "dois terços",
  "1/4": "um quarto",
  "3/4": "três quartos",
};

/** "1 1/2" → "1 e meia"; "3/4" → "três quartos"; demais frações → "x sobre y". */
function falarQuantidade(q: string) {
  return q.replace(/(?:(\d+)\s+)?(\d+)\/(\d+)/g, (_, inteiro: string | undefined, n: string, d: string) => {
    const fr = FRACOES_FALADAS[`${n}/${d}`] ?? `${n} sobre ${d}`;
    return inteiro ? `${inteiro} e ${fr}` : fr;
  });
}

export function textoIngrediente(i: Ingrediente) {
  const chave = i.unidade.trim().toLowerCase();
  const unidade = chave in UNIDADES_FALADAS ? UNIDADES_FALADAS[chave] : i.unidade.trim();
  const qtd = falarQuantidade(i.quantidade.trim());
  return [qtd, unidade, unidade ? "de" : "", i.nome].filter(Boolean).join(" ");
}

export const textoPasso = (p: Passo, total: number) =>
  `Passo ${p.ordem} de ${total}. ${p.instrucao}${p.dica ? `. Dica: ${p.dica}` : ""}`;
