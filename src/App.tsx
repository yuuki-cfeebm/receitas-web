import { Link, Route, Routes } from "react-router-dom";
import { Button } from "@/components/ui/button";
import ListaReceitas from "@/pages/ListaReceitas";
import DetalheReceita from "@/pages/DetalheReceita";
import NovaReceita from "@/pages/NovaReceita";
import EditarReceita from "@/pages/EditarReceita";
import ModoPreparo from "@/pages/ModoPreparo";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ListaReceitas />} />
      <Route path="/receitas/nova" element={<NovaReceita />} />
      <Route path="/receitas/:id" element={<DetalheReceita />} />
      <Route path="/receitas/:id/editar" element={<EditarReceita />} />
      <Route path="/receitas/:id/preparo" element={<ModoPreparo />} />
      <Route
        path="*"
        element={
          <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
            <p className="text-2xl font-bold">Página não encontrada</p>
            <Button asChild>
              <Link to="/">Ir para as receitas</Link>
            </Button>
          </div>
        }
      />
    </Routes>
  );
}
