# Changelog

Histórico de versões do Quiz Vocacional CEUB. Cada versão tem uma *tag* no Git
(`git checkout v0.3.0`, por exemplo, mostra o projeto como estava naquela etapa).
O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e a numeração segue o
[Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [1.1.0] - 04/12/2026 - Revisão geral

Melhorias encontradas no check-up de critérios da disciplina (branch `melhorias/checkup`).
A *tag* `v1.1.0` é criada no commit de merge deste Pull Request na `main`.

### Adicionado
- Content-Security-Policy, `Permissions-Policy` e `Cross-Origin-Opener-Policy` no site (`frontend/vercel.json`); o `vite preview` usa os mesmos cabeçalhos.
- Teste E2E de segurança (`e2e/seguranca.spec.ts`): cabeçalhos, nenhuma violação de CSP em todas as páginas, `robots.txt` e `sitemap.xml`.
- `robots.txt` (bloqueia `/admin` para buscadores) e `sitemap.xml`.
- Validação das variáveis de ambiente ao iniciar a API (`backend/src/config/ambiente.ts`): a API não sobe com `JWT_SECRET` curto, `DATABASE_URL` inválida ou `PORT` errada, e as mensagens nunca mostram o valor dos segredos.
- `npm audit` no CI (bloqueia vulnerabilidade crítica em dependência de produção) e Dependabot (`.github/dependabot.yml`).
- Skills próprias do projeto: `quiz-frontend`, `quiz-design` e `quiz-backend`.
- Este CHANGELOG e as *tags* de versão.

### Alterado
- Páginas carregadas sob demanda (*code splitting* com `lazy` no React Router): o painel do admin não vai mais no pacote principal.
- Actions do CI e do deploy atualizadas (`actions/checkout@v6`, `actions/setup-node@v6`).

### Removido
- Dependência `zod` (não era usada) e o arquivo `public/icons.svg` (sobra do modelo do Vite).

## [1.0.0] - 04/12/2026 - Em produção

### Adicionado
- Rota `GET /api/health/ping`, que responde sem consultar o banco (usada pelo keep-alive e pelo health check do Render, para não gastar as horas do Neon).
- Deploy em produção: banco no Neon (São Paulo), API no Render e site na Vercel, com `/api/*` repassado da Vercel para o Render.
- Deploy automático (`.github/workflows/deploy.yml`): depois que o CI passa na `main`, o GitHub Actions aciona o Deploy Hook do Render e publica o site com a CLI da Vercel.
- Links de produção e passo a passo do deploy no README.

### Corrigido
- Comentários das variáveis de ambiente no `render.yaml`.

## [0.4.0] - 30/11/2026 - Testes ponta a ponta

### Adicionado
- Testes E2E com Playwright (desktop e celular) cobrindo quiz, resultado, catálogo e painel.
- Acessibilidade verificada com axe-core (WCAG 2.1 AA) em todas as páginas.
- Job E2E no CI com PostgreSQL descartável.

### Alterado
- 01/12/2026: remoção de arquivos duplicados e ajuste da seção de skills no README.

## [0.3.0] - 30/11/2026 - Painel do administrador

### Adicionado
- Login do administrador com JWT (`@nestjs/authentication`), senha com hash scrypt e limite de 5 tentativas por minuto.
- Painel com resumo de uso e cadastro, edição e exclusão de cursos e perguntas.
- Testes de autenticação e permissões.

## [0.2.0] - 30/11/2026 - Quiz completo

### Adicionado
- Dados dos 24 cursos presenciais do CEUB e 12 perguntas no modelo RIASEC (seed idempotente).
- Rotas de cursos, perguntas e resultados, com limite de requisições.
- Telas de início, quiz, resultado (PDF e link compartilhável) e catálogo de cursos.
- Testes unitários, e2e da API e de telas.

## [0.1.0] - 30/11/2026 - Estrutura inicial

### Adicionado
- Back-end NestJS + Prisma + Swagger e front-end React + Vite + Tailwind.
- Tabelas no padrão `tbl_NNN_nome` e primeira migration.
- CI no GitHub Actions e configuração de deploy (Render e Vercel).

[1.1.0]: https://github.com/mariagramosa/quiz_vocacional_desweb/compare/v1.0.0...melhorias/checkup
[1.0.0]: https://github.com/mariagramosa/quiz_vocacional_desweb/compare/v0.4.0...v1.0.0
[0.4.0]: https://github.com/mariagramosa/quiz_vocacional_desweb/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/mariagramosa/quiz_vocacional_desweb/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/mariagramosa/quiz_vocacional_desweb/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/mariagramosa/quiz_vocacional_desweb/releases/tag/v0.1.0
