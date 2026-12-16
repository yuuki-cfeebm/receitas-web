import type { Receita, ReceitaInput } from "./types";

export const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:3333").replace(/\/$/, "");
const BASE = `${API_URL}/api/recipes`;

export class ApiError extends Error {
  constructor(message: string, public status: number, public code?: string) {
    super(message);
    this.name = "ApiError";
  }
}

interface ErroApi {
  error?: {
    code?: string;
    message?: string;
    details?: { formErrors?: string[]; fieldErrors?: Record<string, string[]> };
  };
}

/** Monta uma mensagem legível a partir de { error: { code, message, details } }. */
function mensagemDeErro(body: ErroApi, status: number): { msg: string; code?: string } {
  const e = body?.error;
  if (!e) return { msg: `Erro ${status}` };
  let msg = e.message ?? `Erro ${status}`;
  const det = e.details;
  if (e.code === "VALIDATION_ERROR" && det) {
    const campos = Object.entries(det.fieldErrors ?? {}).map(([campo, erros]) => `${campo}: ${erros.join(", ")}`);
    const extras = [...(det.formErrors ?? []), ...campos];
    if (extras.length) msg += ` ${extras.join("; ")}`;
  }
  return { msg, code: e.code };
}

/** Faz a requisição e desembrulha o envelope { data } da API. */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, init);
  } catch {
    throw new ApiError("Não foi possível conectar à API. Verifique se ela está rodando.", 0);
  }
  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const { msg, code } = mensagemDeErro(body ?? {}, res.status);
    throw new ApiError(msg, res.status, code);
  }
  return (body as { data: T }).data;
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const TIPOS_IMAGEM = ["image/jpeg", "image/png", "image/webp"];

export const api = {
  listar: () => request<Receita[]>(""),
  obter: (id: string) => request<Receita>(`/${encodeURIComponent(id)}`),
  criar: (dados: ReceitaInput) => request<Receita>("", json("POST", dados)),
  atualizar: (id: string, dados: ReceitaInput) => request<Receita>(`/${encodeURIComponent(id)}`, json("PUT", dados)),
  remover: (id: string) => request<void>(`/${encodeURIComponent(id)}`, { method: "DELETE" }),
  /** Envia um print/foto; a API extrai a receita e devolve um rascunho (ainda não salvo). */
  importarImagem: (arquivo: File) => {
    const fd = new FormData();
    fd.append("image", arquivo);
    return request<ReceitaInput>("/extract", { method: "POST", body: fd });
  },
};
