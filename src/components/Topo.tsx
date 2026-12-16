import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function Topo({ titulo, voltarPara, acoes }: { titulo: string; voltarPara?: string; acoes?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-16 max-w-2xl items-center gap-2 px-3">
        {voltarPara && (
          <Button asChild variant="ghost" size="icon" aria-label="Voltar">
            <Link to={voltarPara}>
              <ArrowLeft className="size-6" />
            </Link>
          </Button>
        )}
        <h1 className="flex-1 truncate px-1 text-xl font-extrabold">{titulo}</h1>
        {acoes}
      </div>
    </header>
  );
}
