/** Lado máximo, em pixels, da foto salva junto da receita. */
const LADO_MAXIMO = 400;

/** Maior quadrado centralizado dentro de uma imagem. */
export function recorteCentral(largura: number, altura: number) {
  const lado = Math.min(largura, altura);
  return { x: (largura - lado) / 2, y: (altura - lado) / 2, lado };
}

/** Corta a foto em quadrado, reduz e devolve uma data URL JPEG leve o bastante para ir no JSON da receita. */
export async function prepararFoto(arquivo: File): Promise<string> {
  let imagem: ImageBitmap;
  try {
    imagem = await createImageBitmap(arquivo);
  } catch {
    throw new Error("Não consegui abrir essa imagem. Tente outra.");
  }
  try {
    const { x, y, lado } = recorteCentral(imagem.width, imagem.height);
    const destino = Math.min(lado, LADO_MAXIMO);
    const canvas = document.createElement("canvas");
    canvas.width = destino;
    canvas.height = destino;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Não consegui preparar a imagem neste navegador.");
    // JPEG não tem transparência: sem o fundo branco, PNGs transparentes ficariam pretos.
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, destino, destino);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(imagem, x, y, lado, lado, 0, 0, destino, destino);
    return canvas.toDataURL("image/jpeg", 0.8);
  } finally {
    imagem.close();
  }
}
