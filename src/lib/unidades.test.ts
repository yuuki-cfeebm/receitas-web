import { describe, expect, it } from "vitest";
import { unidadeConhecida } from "./unidades";

describe("unidadeConhecida", () => {
  it("ignora maiúsculas, acentos e plural", () => {
    expect(unidadeConhecida("xicara")).toBe("Xícara");
    expect(unidadeConhecida(" Xícaras ")).toBe("Xícara");
    expect(unidadeConhecida("unidades")).toBe("Unidade");
  });

  it("reconhece as formas por extenso que a IA devolve", () => {
    expect(unidadeConhecida("colheres de sopa")).toBe("C. de sopa");
    expect(unidadeConhecida("colher de chá")).toBe("C. de chá");
    expect(unidadeConhecida("gramas")).toBe("g");
    expect(unidadeConhecida("a gosto")).toBe("A gosto");
  });

  it("não confunde unidades personalizadas", () => {
    expect(unidadeConhecida("garrafa")).toBeUndefined();
    expect(unidadeConhecida("")).toBeUndefined();
  });
});
