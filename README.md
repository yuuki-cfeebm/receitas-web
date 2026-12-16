# receitas-web

Front-end (MVP) do app de receitas "mãos livres": cadastro por print/foto e modo preparo com leitura em voz alta.

## Rodando

```bash
npm install
cp .env.example .env   # ajuste VITE_API_URL se a API não estiver em http://localhost:3333
npm run dev
```

Scripts: `dev`, `build`, `preview`, `typecheck`, `test` (vitest).

## Stack

React 19 + Vite + TypeScript · Tailwind CSS v4 · componentes no estilo shadcn/ui (`src/components/ui`) · framer-motion · react-router.

## Telas

| Rota | O quê |
| --- | --- |
| `/` | Lista com busca por nome ou ingrediente |
| `/receitas/nova` | Foto (câmera), print (galeria) ou digitação manual → revisão → salvar |
| `/receitas/:id` | Detalhe, checklist de ingredientes, ouvir ingredientes, editar/excluir |
| `/receitas/:id/editar` | Edição |
| `/receitas/:id/preparo` | Modo preparo em tela cheia |

### Modo preparo
- Um passo por vez, texto grande, botões de 80px.
- Navegação: botões, deslizar para os lados, setas do teclado (← →) e espaço para ler/parar.
- Leitura em voz alta via Web Speech API (pt-BR), com leitura automática opcional (lembrada no navegador).
- Tela mantida acesa com a Screen Wake Lock API (quando o navegador suporta).
- Ingredientes acessíveis num painel inferior, com checklist.
- Respeita `prefers-reduced-motion`.

## Contrato esperado da API

Tipos em [`src/lib/types.ts`](src/lib/types.ts); cliente em [`src/lib/api.ts`](src/lib/api.ts).

| Método | Rota | Corpo | Resposta |
| --- | --- | --- | --- |
| GET | `/api/recipes` | — | `{ data: Receita[] }` |
| GET | `/api/recipes/:id` | — | `{ data: Receita }` |
| POST | `/api/recipes` | `ReceitaInput` (JSON) | `201 { data: Receita }` |
| PUT | `/api/recipes/:id` | `ReceitaInput` (JSON) | `{ data: Receita }` |
| DELETE | `/api/recipes/:id` | — | 204 |
| POST | `/api/recipes/extract` | `multipart/form-data`, campo `image` (JPEG/PNG/WEBP, até 10 MB) | `{ data: ReceitaInput }` (rascunho **não salvo**) |

`ReceitaInput` = `Receita` sem `id`, `criadoEm` e `atualizadoEm`. `foto` (opcional) é uma data URL; o front corta em quadrado e reduz para até 400 px antes de enviar. Erros vêm como `{ error: { code, message, details? } }`; em `VALIDATION_ERROR` os `fieldErrors` aparecem junto da mensagem.
A API precisa liberar CORS para a origem do front (`http://localhost:5173` em dev).
