import { describe, expect, it } from "vitest";
import { escalarIngredientes, escalarQuantidade, formatarNumero } from "./escala";

describe("escalarQuantidade", () => {
  it("fator 1 devolve o texto original intacto", () => {
    expect(escalarQuantidade("1,50", 1)).toBe("1,50");
    expect(escalarQuantidade(" 1/2 ", 1)).toBe(" 1/2 ");
  });

  it("inteiros", () => {
    expect(escalarQuantidade("2", 2)).toBe("4");
    expect(escalarQuantidade("200", 1.5)).toBe("300");
    expect(escalarQuantidade("3", 0.5)).toBe("1 1/2");
    expect(escalarQuantidade("1", 0.5)).toBe("1/2");
  });

  it("decimais com ponto ou vírgula viram decimal com vírgula", () => {
    expect(escalarQuantidade("1.5", 2)).toBe("3");
    expect(escalarQuantidade("1,5", 3)).toBe("4,5");
    expect(escalarQuantidade("0,25", 0.5)).toBe("0,13");
  });

  it("frações comuns", () => {
    expect(escalarQuantidade("1/2", 2)).toBe("1");
    expect(escalarQuantidade("1/4", 2)).toBe("1/2");
    expect(escalarQuantidade("3/4", 2)).toBe("1 1/2");
    expect(escalarQuantidade("1/3", 2)).toBe("2/3");
    expect(escalarQuantidade("1/3", 3)).toBe("1");
    expect(escalarQuantidade("2/3", 1.5)).toBe("1");
  });

  it("frações mistas e unicode", () => {
    expect(escalarQuantidade("1 1/2", 2)).toBe("3");
    expect(escalarQuantidade("½", 3)).toBe("1 1/2");
    expect(escalarQuantidade("1½", 2)).toBe("3");
  });

  it("frações sem equivalente amigável caem para decimal", () => {
    expect(escalarQuantidade("1/3", 0.5)).toBe("0,17");
  });

  it("faixas e texto junto ao número", () => {
    expect(escalarQuantidade("2 a 3", 2)).toBe("4 a 6");
    expect(escalarQuantidade("2-3", 2)).toBe("4-6");
    expect(escalarQuantidade("cerca de 2", 1.5)).toBe("cerca de 3");
  });

  it("texto não numérico fica intacto", () => {
    expect(escalarQuantidade("a gosto", 2)).toBe("a gosto");
    expect(escalarQuantidade("q.b.", 3)).toBe("q.b.");
    expect(escalarQuantidade("", 2)).toBe("");
  });
});

describe("formatarNumero", () => {
  it("evita dízimas", () => {
    expect(formatarNumero(1 / 3, false)).toBe("0,33");
    expect(formatarNumero(10 / 3, true)).toBe("3 1/3");
    expect(formatarNumero(2.0000001, true)).toBe("2");
  });
});

describe("escalarIngredientes", () => {
  it("não altera os dados originais", () => {
    const orig = [{ nome: "farinha", quantidade: "1/2", unidade: "Xícara" }];
    const r = escalarIngredientes(orig, 2);
    expect(r[0].quantidade).toBe("1");
    expect(orig[0].quantidade).toBe("1/2");
  });
});
