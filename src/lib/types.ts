export interface Ingrediente {
  nome: string;
  quantidade: string;
  unidade: string;
}

export interface Passo {
  ordem: number;
  instrucao: string;
  dica?: string;
}

export interface Receita {
  id: string;
  titulo: string;
  descricao?: string;
  tempoPreparoMinutos?: number;
  porcoes?: number;
  /** Foto quadrada do prato, como data URL. */
  foto?: string;
  ingredientes: Ingrediente[];
  passos: Passo[];
  criadoEm: string;
  atualizadoEm?: string;
}

/** Corpo enviado ao criar/editar: o servidor define id e criadoEm. */
export type ReceitaInput = Omit<Receita, "id" | "criadoEm" | "atualizadoEm">;
