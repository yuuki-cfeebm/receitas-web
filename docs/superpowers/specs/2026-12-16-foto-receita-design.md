# Foto do prato na receita

Status: aprovado em 2026-12-16.

**Objetivo:** mostrar uma foto quadrada à esquerda das informações no card da lista, para reconhecer a receita de relance.

## Design

- **Card (`ListaReceitas`)**: quadrado de ~96 px à esquerda; título, descrição e tempo/porções à direita.
- **Sem foto**: quadrado do mesmo tamanho, cor suave, ícone de panela. Sem texto: o card inteiro já é um link, e o convite fica no formulário.
- **Detalhe da receita**: foto de ~192 px acima do título; sem foto, não mostra nada.
- **Formulário (nova e editar)**: campo opcional "Foto do prato", com prévia, trocar e remover.
- **Navegador**: corta no centro em quadrado e reduz para ~400 px (JPEG) antes de enviar.
- **API**: campo opcional `foto` (data URL de imagem, com limite de tamanho) em POST/PUT. Receitas antigas continuam válidas.

## Fora do escopo

- Usar o print da receita como foto automaticamente (costuma ser imagem de texto).
- Foto em tela cheia.
- A extração por IA não devolve `foto`.

## Abordagens

1. **Data URL no documento do Firestore (escolhida)**: sem configuração extra; a lista fica um pouco mais pesada e a foto é pequena. O documento tem limite de 1 MiB e o JSON da API, de 1 MB.
2. **Firebase Storage**: fotos grandes e lista leve; exige ativar o serviço, plano pago e limpeza de arquivos órfãos.
