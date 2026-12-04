---
name: quiz-frontend
description: Regras do front-end do Quiz Vocacional CEUB (React 19 + Vite + Tailwind 4) - acessibilidade WCAG 2.1 AA, Mobile First, performance (code splitting), comunicação com a API por JWT, segurança no navegador (CSP, XSS) e testes (Vitest + Playwright + axe). Use ao criar ou alterar qualquer tela, componente, rota ou chamada à API em frontend/.
---

# Front-end do Quiz Vocacional

Skill criada pela equipe a partir dos critérios da disciplina ("Criar skills - Front End").
Vale para tudo em `frontend/`. Para o visual (cores, tipografia, componentes), siga também a skill `quiz-design`.

## Estrutura

- `src/rotas.tsx`: todas as rotas. Só `Inicio` e `NaoEncontrado` são importados direto; as outras páginas usam `lazy` (code splitting). **Página nova = rota com `lazy`**, nunca import estático, para o estudante não baixar código que não usa (o painel do admin nunca vai no pacote principal).
- `src/paginas/`: páginas públicas. `src/admin/`: painel. `src/componentes/`: peças reutilizáveis (`Layout`, `Estado`, `CartaoCurso`, `useTitulo`).
- `src/api.ts`: **única** porta de saída para a API. Componentes não chamam `fetch` direto.
- Dados do servidor: TanStack Query (`useQuery`/`useMutation`), nunca `useEffect` + `fetch`. Estado do quiz: `useState`, salvo no `sessionStorage` para sobreviver a um recarregamento.

## Acessibilidade (WCAG 2.1 AA) - obrigatória

1. Toda página chama `useTitulo('...')` (título da aba muda a cada página) e tem um único `<h1>`.
2. Campos de formulário: `<label htmlFor>` ligado ao `id` (use `useId()`); nunca só placeholder.
3. Mensagens que aparecem sozinhas: erro com `role="alert"`, carregando/sucesso com `role="status"` (componentes `Carregando` e `MensagemErro`).
4. Botão de ícone ou com texto repetido ("Editar") ganha texto para leitor de tela: `Editar <span className="sr-only">{nome}</span>` - **o espaço fica fora do span**, senão o nome acessível sai colado.
5. Grupo de opções do quiz: `<fieldset>` + `<legend>` com `<input type="radio">` de verdade (teclado funciona sem código extra).
6. Foco: não remova o contorno; `:focus-visible` já está no `index.css`. O `Layout` move o foco para o `<main>` a cada troca de página e mantém o link "Pular para o conteúdo".
7. Contraste mínimo 4,5:1: use só as cores do tema (`quiz-design`).
8. Respeite `prefers-reduced-motion` (já no CSS global); nada de animação essencial.
9. Link externo: `target="_blank"` sempre com `rel="noopener noreferrer"` e aviso "(abre em nova aba)" para leitor de tela.

## Mobile First

- Escreva as classes para o celular primeiro e só depois `sm:`/`md:`/`lg:` para telas maiores (ex.: `grid gap-4 md:grid-cols-2`).
- Área de toque mínima de 44 px (`min-h-11`/`min-h-12` nos botões e campos).
- Use `min-h-dvh` (não `100vh`) e teste a 375 px de largura: nada pode rolar na horizontal.

## Performance web

- Code splitting por rota (acima). Não adicione biblioteca grande para algo pequeno: confira o tamanho em `npm run build`.
- Sem cascata de requisições: o quiz pede perguntas **e** alternativas numa só chamada (`GET /api/quiz/perguntas`); mantenha assim.
- `useMemo` só para cálculo caro de verdade (ex.: filtro do catálogo em `Cursos.tsx`).
- Meta: Lighthouse 100 em Performance e Acessibilidade (celular e desktop).

## Comunicação com o back-end (JWT)

- Tudo vai para `/api/...` no **mesmo domínio**: a Vercel repassa para o Render (`vercel.json`) e, no desenvolvimento, o Vite faz o mesmo (`vite.config.ts`). Nunca escreva a URL do Render no código.
- Painel do admin: o token do login fica no `sessionStorage` (`sessaoAdmin`) e `chamarAdmin` envia `Authorization: Bearer <token>`. Resposta 401 = sessão encerrada e volta para o login.
- Como o token não vai em cookie, não existe risco de CSRF; por isso também não use cookies para autenticação.

## Segurança no navegador

- Proibido `dangerouslySetInnerHTML`, `eval` e montar HTML com strings: o React já escapa o conteúdo (proteção contra XSS).
- A Content-Security-Policy do `vercel.json` só permite scripts, estilos e chamadas do próprio site. Não adicione CDN, fonte externa ou script de terceiros sem atualizar a CSP (o teste `e2e/seguranca.spec.ts` acusa violação).
- Nunca guarde segredo no front: qualquer valor no código ou em `VITE_*` é público.
- Validação no front (atributos `required`, `type`, `min`, `max`) é só conforto; a regra que vale está na API.

## Testes

- `npm test` (Vitest + Testing Library): teste o que o usuário vê (`getByRole`, `getByLabelText`). Páginas carregadas com `lazy` aparecem depois: use `await screen.findBy...`.
- `npm run test:e2e` (Playwright, desktop e Pixel 7) com axe-core: toda página nova entra em `e2e/acessibilidade.spec.ts` e precisa de **zero** violações WCAG 2.1 AA.
- Antes do Pull Request: `npm run lint && npm test && npm run build`.
