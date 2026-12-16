import { describe, expect, it } from "vitest";
import { recorteCentral } from "./foto";

describe("recorteCentral", () => {
  it("paisagem corta as laterais", () => {
    expect(recorteCentral(1600, 900)).toEqual({ x: 350, y: 0, lado: 900 });
  });

  it("retrato corta em cima e embaixo", () => {
    expect(recorteCentral(900, 1600)).toEqual({ x: 0, y: 350, lado: 900 });
  });

  it("quadrada fica inteira", () => {
    expect(recorteCentral(500, 500)).toEqual({ x: 0, y: 0, lado: 500 });
  });
});
