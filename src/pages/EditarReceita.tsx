import { useNavigate, useParams } from "react-router-dom";
import { Carregando, Erro } from "@/components/Estados";
import { ReceitaForm } from "@/components/ReceitaForm";
import { Topo } from "@/components/Topo";
import { useAsync } from "@/hooks/useAsync";
import { api } from "@/lib/api";
import type { ReceitaInput } from "@/lib/types";

export default function EditarReceita() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data, error, loading, recarregar } = useAsync(() => api.obter(id), [id]);

  async function salvar(dados: ReceitaInput) {
    await api.atualizar(id, dados);
    navigate(`/receitas/${id}`, { replace: true });
  }

  return (
    <div className="min-h-dvh">
      <Topo titulo="Editar receita" voltarPara={`/receitas/${id}`} />
      <main className="mx-auto max-w-2xl px-4 pt-5">
        {loading && <Carregando />}
        {error && <Erro mensagem={error} onTentar={recarregar} />}
        {data && (
          <ReceitaForm
            inicial={{
              titulo: data.titulo,
              descricao: data.descricao,
              tempoPreparoMinutos: data.tempoPreparoMinutos,
              porcoes: data.porcoes,
              foto: data.foto,
              ingredientes: data.ingredientes,
              passos: [...data.passos].sort((a, b) => a.ordem - b.ordem),
            }}
            textoSalvar="Salvar alterações"
            onSalvar={salvar}
          />
        )}
      </main>
    </div>
  );
}
