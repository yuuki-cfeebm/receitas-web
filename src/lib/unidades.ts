export const UNIDADES = ["g", "kg", "ml", "l", "C. de chá", "C. de sobremesa", "C. de sopa", "Xícara", "Unidade", "A gosto"] as const;

const POR_EXTENSO: Record<string, string> = { grama: "g", quilo: "kg", mililitro: "ml", litro: "l" };

/** "Colheres de sopa" e "C. de sopa" → "c. de sopa"; "Xícaras" → "xicara". */
function chave(s: string) {
  const k = s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()
    .toLowerCase()
    .replace(/^colher(es)?\b/, "c.")
    .replace(/s$/, "");
  return POR_EXTENSO[k] ?? k;
}

/** Unidade da lista equivalente ao texto, se houver. */
export const unidadeConhecida = (texto: string) => UNIDADES.find((u) => chave(u) === chave(texto));
