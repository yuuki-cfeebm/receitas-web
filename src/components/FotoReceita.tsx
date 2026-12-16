import { CookingPot } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  foto?: string;
  className?: string;
}

/** Foto quadrada da receita; sem foto, mostra um ícone no mesmo espaço. Decorativa: o título sempre vem ao lado. */
export function FotoReceita({ foto, className }: Props) {
  const classes = cn("size-24 shrink-0 rounded-xl", className);
  if (foto) return <img src={foto} alt="" className={cn(classes, "object-cover")} />;
  return (
    <div className={cn(classes, "flex items-center justify-center bg-secondary text-muted-foreground")} aria-hidden>
      <CookingPot className="size-9 opacity-60" />
    </div>
  );
}
