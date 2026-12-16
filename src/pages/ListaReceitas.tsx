import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ChefHat, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Carregando, Erro } from "@/components/Estados";
import { FotoReceita } from "@/components/FotoReceita";
import { ReceitaMeta } from "@/components/ReceitaMeta";
import { useAsync } from "@/hooks/useAsync";
import { api } from "@/lib/api";

const semAcento = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export default function ListaReceitas() {
  const { data, error, loading, recarregar } = useAsync(api.listar, []);
  const [busca, setBusca] = useState("");

  const filtradas = useMemo(() => {
    const q = semAcento(busca.trim());
    const lista = [...(data ?? [])].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
    if (!q) return lista;
    return lista.filter((r) => semAcento(r.titulo).includes(q) || r.ingredientes.some((i) => semAcento(i.nome).includes(q)));
  }, [data, busca]);

  return (
    <div className="mx-auto min-h-dvh max-w-2xl px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-32">
      <header className="mb-5 flex items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <ChefHat className="size-7" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold leading-tight">Minhas receitas</h1>
          <p className="text-muted-foreground">Cozinhe com as mãos livres</p>
        </div>
      </header>

      <div className="relative mb-5">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por nome ou ingrediente"
          className="pl-12"
          aria-label="Buscar receitas"
        />
      </div>

      {loading && <Carregando />}
      {error && <Erro mensagem={error} onTentar={recarregar} />}

      {!loading && !error && data?.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <span className="text-6xl" aria-hidden>
            🍳
          </span>
          <p className="text-lg text-muted-foreground">Nenhuma receita ainda. Que tal tirar um print da sua favorita?</p>
          <Button asChild size="lg">
            <Link to="/receitas/nova">
              <Plus /> Adicionar receita
            </Link>
          </Button>
        </div>
      )}

      {!loading && !error && !!data?.length && filtradas.length === 0 && (
        <p className="py-10 text-center text-muted-foreground">Nada encontrado para “{busca}”.</p>
      )}

      <ul className="flex flex-col gap-3">
        {filtradas.map((r, i) => (
          <motion.li
            key={r.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: Math.min(i, 8) * 0.03 }}
          >
            <Link to={`/receitas/${r.id}`} className="block rounded-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <Card className="flex-row items-center p-3 transition-colors duration-150 hover:border-primary/40 active:bg-secondary">
                <FotoReceita foto={r.foto} />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <CardTitle className="text-xl break-words">{r.titulo}</CardTitle>
                  {r.descricao && <CardDescription className="line-clamp-2 text-base">{r.descricao}</CardDescription>}
                  <ReceitaMeta receita={r} />
                </div>
              </Card>
            </Link>
          </motion.li>
        ))}
      </ul>

      {!!data?.length && (
        <Button asChild size="lg" className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 rounded-full shadow-lg">
          <Link to="/receitas/nova">
            <Plus /> Nova receita
          </Link>
        </Button>
      )}
    </div>
  );
}
