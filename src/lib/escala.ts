import type { Ingrediente } from "./types";

export const FATORES = [
  { valor: 0.5, rotulo: "0,5x", descricao: "Meia" },
  { valor: 1, rotulo: "1x", descricao: "Original" },
  { valor: 1.5, rotulo: "1,5x", descricao: "" },
  { valor: 2, rotulo: "2x", descricao: "Dobro" },
  { valor: 3, rotulo: "3x", descricao: "Triplo" },
] as const;

/** Lê o fator de um parâmetro de URL; qualquer valor desconhecido vira 1. */
export function lerFator(v: string | null): number {
  const n = Number(v);
  return FATORES.some((f) => f.valor === n) ? n : 1;
}

const UNICODE: Record<string, number> = { "½": 1 / 2, "⅓": 1 / 3, "⅔": 2 / 3, "¼": 1 / 4, "¾": 3 / 4, "⅛": 1 / 8 };

/** Frações "amigáveis" aceitas na saída. */
const FRACOES_AMIGAVEIS: [number, string][] = [
  [1 / 4, "1/4"],
  [1 / 3, "1/3"],
  [1 / 2, "1/2"],
  [2 / 3, "2/3"],
  [3 / 4, "3/4"],
];
const TOLERANCIA = 0.01;

/**
 * Formata um número para cozinha.
 * @param preferirFracao true → tenta "1 1/2", "2/3"…; senão (ou se não houver fração amigável) usa até 2 casas com vírgula.
 */
export function formatarNumero(n: number, preferirFracao: boolean): string {
  const inteiro = Math.floor(n + TOLERANCIA / 10);
  const resto = n - inteiro;

  if (Math.abs(resto) < TOLERANCIA / 10 || 1 - resto < TOLERANCIA / 10) return String(Math.round(n));

  if (preferirFracao) {
    if (1 - resto < TOLERANCIA) return String(inteiro + 1);
    const amigavel = FRACOES_AMIGAVEIS.find(([v]) => Math.abs(v - resto) < TOLERANCIA);
    if (amigavel) return inteiro ? `${inteiro} ${amigavel[1]}` : amigavel[1];
  }

  return String(Math.round(n * 100) / 100).replace(".", ",");
}

// Ordem importa: fração mista → fração simples → unicode (com inteiro opcional) → inteiro/decimal
const TOKEN = /(\d+)\s+(\d+)\/(\d+)|(\d+)\/(\d+)|(\d+)?\s?([½⅓⅔¼¾⅛])|(\d+(?:[.,]\d+)?)/g;

/**
 * Multiplica cada número presente na quantidade (texto livre), preservando o resto do texto.
 * "1/2" ×2 → "1"; "1,5" ×3 → "4,5"; "2 a 3" ×2 → "4 a 6"; "a gosto" → "a gosto".
 */
export function escalarQuantidade(quantidade: string, fator: number): string {
  if (fator === 1 || !quantidade) return quantidade;

  return quantidade.replace(TOKEN, (match, mInt, mNum, mDen, fNum, fDen, uInt, uChar, dec) => {
    let valor: number;
    let preferirFracao = true;

    if (mInt !== undefined) valor = Number(mInt) + Number(mNum) / Number(mDen);
    else if (fNum !== undefined) valor = Number(fNum) / Number(fDen);
    else if (uChar !== undefined) valor = (uInt ? Number(uInt) : 0) + UNICODE[uChar];
    else {
      preferirFracao = !/[.,]/.test(dec);
      valor = Number(String(dec).replace(",", "."));
    }

    if (!Number.isFinite(valor)) return match;
    return formatarNumero(valor * fator, preferirFracao);
  });
}

export const escalarIngredientes = (ingredientes: Ingrediente[], fator: number): Ingrediente[] =>
  ingredientes.map((i) => ({ ...i, quantidade: escalarQuantidade(i.quantidade, fator) }));
