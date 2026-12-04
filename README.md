# Quiz Vocacional CEUB

Aplicação web **pública e gratuita** que ajuda estudantes recém-saídos do Ensino Médio a descobrir quais cursos de graduação do **CEUB (Centro Universitário de Brasília)** combinam com o seu perfil, por meio de um quiz vocacional baseado no modelo **RIASEC (Holland)**.

Projeto da disciplina **Desenvolvimento Web** — Prof. William Ribeiro.
Equipe: **Maria Rita** e **Cauã Cavalhieri**.

Este README documenta **tudo** sobre o projeto: como foi desenvolvido, onde está hospedado, banco de dados, frameworks e decisões técnicas.

## Links

| O quê | Endereço |
|---|---|
| **Site (produção)** | https://quiz-vocacional-ceub.vercel.app |
| API (produção) | https://quiz-vocacional-ceub.vercel.app/api (repassada pela Vercel para o Render) |
| Documentação da API (Swagger) | https://quiz-vocacional-ceub.vercel.app/api/docs |
| Verificação de saúde (API + banco) | https://quiz-vocacional-ceub.vercel.app/api/health |
| Painel do administrador | https://quiz-vocacional-ceub.vercel.app/admin/login |
| API direto no Render | https://quiz-vocacional-api.onrender.com/api |
| Repositório | https://github.com/mariagramosa/quiz_vocacional_desweb |
| Documento de arquitetura | [docs/documento-de-arquitetura.pdf](docs/documento-de-arquitetura.pdf) |
| Histórico de versões | [CHANGELOG.md](CHANGELOG.md) |

> A primeira visita depois de um tempo parado pode levar alguns segundos a mais: o banco (Neon, plano gratuito) desliga quando ninguém usa e religa sozinho.

## Sumário

1. [Funcionalidades](#funcionalidades)
2. [Tecnologias](#tecnologias)
3. [Arquitetura e hospedagem](#arquitetura-e-hospedagem)
4. [Estrutura do repositório](#estrutura-do-repositório)
5. [Banco de dados](#banco-de-dados)
6. [Rotas da API](#rotas-da-api)
7. [Segurança](#segurança)
8. [Acessibilidade, Mobile First e performance](#acessibilidade-mobile-first-e-performance)
9. [Testes e integração contínua](#testes-e-integração-contínua)
10. [Como rodar localmente](#como-rodar-localmente)
11. [Implantação (deploy)](#implantação-deploy)
12. [Fluxo de trabalho no Git](#fluxo-de-trabalho-no-git)
13. [Skills](#skills)
14. [Documentação do projeto](#documentação-do-projeto)
15. [Histórico](#histórico)

## Funcionalidades

- Quiz vocacional anônimo (sem cadastro), com perguntas sobre interesses e atividades.
- Resultado com o perfil RIASEC do estudante e os cursos do CEUB com mais afinidade.
- Resultado salvo como **PDF** e acessível por um **link compartilhável**.
- Catálogo com os cursos de graduação do CEUB.
- Painel administrativo (`/admin`, login com JWT) com resumo de uso, cadastro/edição de cursos e de perguntas.

## Tecnologias

| Camada | Tecnologia | Motivo |
|---|---|---|
| Front-end | **React 19 + TypeScript**, Vite 8 | SPA rápida, tipada, build otimizado |
| Estilo | **Tailwind CSS 4** | Mobile First com classes utilitárias, CSS final pequeno |
| Rotas / dados | React Router, TanStack Query | Navegação (páginas carregadas sob demanda) e cache das requisições |
| Back-end | **NestJS 12** (Node.js 24 LTS + TypeScript) | Framework exigido pela disciplina; arquitetura modular |
| API | REST + **Swagger/OpenAPI** | Documentação automática em `/api/docs` |
| ORM / migrations | **Prisma 7** | Consultas tipadas e parametrizadas; migrations versionadas |
| Banco de dados | **PostgreSQL 18** (Neon) | Relacional, gratuito e gerenciado na nuvem |
| Autenticação | **JWT** (HS256) + hash de senha **scrypt**, com `@nestjs/authentication` | Login do administrador; pacote oficial do NestJS |
| Testes | Vitest, Testing Library, Supertest, Playwright (E2E) | Unitários, integração e ponta a ponta |
| CI/CD | GitHub Actions + deploy automático (Vercel e Render) | Todo push na `main` é testado e publicado |

## Arquitetura e hospedagem

```
Navegador (celular / computador)
        │ HTTPS
        ▼
Vercel ── serve o front-end React (CDN)
        │ /api/*  → repassado (rewrite) para o Render
        ▼
Render ── API NestJS (Node.js 24)
        │ Prisma (TLS)
        ▼
Neon ──── PostgreSQL gerenciado
```

- **Front-end na Vercel**: hospedagem estática com CDN e HTTPS automático.
- **API no Render** (plano gratuito). Esse plano "adormece" o serviço após 15 min sem acesso; para evitar a espera de ~1 min ao acordar, um monitor (UptimeRobot) e um workflow do GitHub Actions (`keep-alive.yml`) acessam `/api/health/ping` periodicamente. Essa rota não consulta o banco: assim o Neon (plano gratuito, 100 horas de computação por mês) pode suspender quando ninguém usa o quiz.
- **Mesma origem**: a Vercel repassa `/api/*` para o Render (`frontend/vercel.json`). Para o navegador, site e API estão no mesmo domínio — não há problema de CORS nem de cookies entre domínios.
- **Banco no Neon**: PostgreSQL gratuito, com backups automáticos e conexão criptografada (`sslmode=require`). Região: AWS São Paulo (`sa-east-1`); a API fica no Render em Virginia (EUA), região mais próxima disponível no plano gratuito.
- Nenhum componente de produção roda em `localhost`; `localhost` é usado apenas durante o desenvolvimento.

## Estrutura do repositório

```
quiz_vocacional_desweb/
├── backend/                 API NestJS
│   ├── prisma/
│   │   ├── schema.prisma    modelo de dados (tabelas tbl_NNN_nome)
│   │   ├── migrations/      migrations SQL versionadas
│   │   ├── dados.ts         dados iniciais: perfis RIASEC, 24 cursos, 12 perguntas
│   │   └── seed.ts          carga dos dados iniciais (npm run db:seed)
│   ├── src/
│   │   ├── main.ts          inicialização: prefixo /api, helmet, validação, Swagger
│   │   ├── app.module.ts    módulo raiz (+ limite de requisições)
│   │   ├── config/          conferência das variáveis de ambiente ao iniciar
│   │   ├── prisma/          conexão com o banco (PrismaService)
│   │   ├── health/          GET /api/health
│   │   ├── cursos/          GET /api/cursos
│   │   ├── quiz/            perguntas, cálculo RIASEC (pontuacao.ts) e resultados
│   │   ├── auth/            login do administrador (JWT) e verificação do token
│   │   └── admin/           rotas do painel: resumo, cursos e perguntas
│   ├── test/                testes e2e da API
│   └── .claude/skills/      skills do back-end (quiz-backend + oficiais do NestJS)
├── frontend/                SPA React
│   ├── src/
│   │   ├── rotas.tsx        rotas (páginas carregadas sob demanda)
│   │   ├── paginas/         Início, Quiz, Resultado, Cursos, 404
│   │   ├── admin/           login e painel do administrador
│   │   ├── componentes/     Layout, cartão de curso, estados de carregando/erro
│   │   └── api.ts           chamadas à API
│   ├── public/              favicon, robots.txt e sitemap.xml
│   ├── e2e/                 testes E2E (Playwright + axe-core)
│   ├── .claude/skills/      skills do front-end (quiz-frontend, quiz-design)
│   └── vercel.json          proxy /api → Render e cabeçalhos de segurança (CSP)
├── .github/
│   ├── workflows/           CI (testes), deploy automático e keep-alive
│   └── dependabot.yml       atualizações de dependências
├── docs/                    documento de arquitetura (PDF e Word)
├── CHANGELOG.md             versões do projeto
└── render.yaml              configuração da API no Render
```

## Banco de dados

PostgreSQL acessado pelo Prisma. As tabelas seguem o padrão exigido **`tbl` + número + nome**:

| Tabela | Conteúdo |
|---|---|
| `tbl_001_administradores` | Administradores (e-mail único, senha em hash scrypt) |
| `tbl_002_areas` | Os 6 perfis RIASEC: Realista, Investigativo, Artístico, Social, Empreendedor, Convencional |
| `tbl_003_cursos` | Cursos de graduação do CEUB (grau, duração, turnos, modalidade, link oficial) |
| `tbl_004_curso_area` | Afinidade (peso 1–3) de cada curso com cada perfil |
| `tbl_005_perguntas` | Perguntas do quiz |
| `tbl_006_alternativas` | Alternativas; cada uma pontua um perfil RIASEC |
| `tbl_007_resultados` | Resultados anônimos (UUID usado no link compartilhável) |
| `tbl_008_respostas` | Respostas de cada resultado |

**Como o resultado é calculado** (`backend/src/quiz/pontuacao.ts`):

1. O quiz tem 12 perguntas; cada uma tem 6 alternativas, uma para cada perfil RIASEC (a ordem muda a cada pergunta).
2. Cada alternativa escolhida soma 1 ponto no seu perfil (0 a 12 pontos por perfil).
3. Os até 3 perfis com mais pontos formam o código do estudante (ex.: `ISA`); empates seguem a ordem R-I-A-S-E-C.
4. Cada curso tem perfis com peso de 1 a 3. A **afinidade** (0–100%) é a média dos pontos do estudante nesses perfis, ponderada pelo peso, em relação ao perfil mais forte dele. O resultado mostra os 6 cursos com maior afinidade.

Exemplo: o estudante fez I = 5, C = 3, R = 2, A = 1, S = 1 e E = 0 (código `ICR`). Ciência da Computação tem pesos
I = 3, C = 2 e R = 1. Afinidade = (5×3 + 3×2 + 2×1) ÷ ((3 + 2 + 1) × 5) = 23 ÷ 30 = **77%**.

**Dados iniciais** (`backend/prisma/dados.ts`): 24 cursos presenciais do CEUB com grau, duração, turnos e campus conferidos nas páginas oficiais em 30/11/2026; descrições, pesos RIASEC e perguntas escritos pela equipe. O seed (`npm run db:seed`) pode rodar várias vezes sem duplicar: atualiza áreas e cursos e só cria perguntas se o banco não tiver nenhuma.

## Rotas da API

Documentação interativa completa em `/api/docs` (Swagger).

| Método | Rota | Descrição | Respostas |
|---|---|---|---|
| GET | `/api/health` | API e banco funcionando? | 200, 503 |
| GET | `/api/health/ping` | Só a API (sem consultar o banco), para os monitores de keep-alive | 200 |
| GET | `/api/cursos` | Cursos ativos com seus perfis RIASEC | 200 |
| GET | `/api/cursos/:slug` | Um curso | 200, 404 |
| GET | `/api/quiz/perguntas` | Perguntas e alternativas (sem revelar o perfil de cada alternativa) | 200 |
| POST | `/api/resultados` | Envia as respostas; calcula e salva o resultado anônimo | 201, 400, 429 |
| GET | `/api/resultados/:id` | Resultado salvo (link compartilhável) | 200, 400, 404 |
| POST | `/api/auth/login` | Login do administrador; devolve um JWT válido por 1 h | 200, 400, 401, 429 |
| GET | `/api/auth/eu` | Administrador do token 🔒 | 200, 401 |
| GET | `/api/admin/resumo` | Quizzes respondidos e perfis mais comuns 🔒 | 200, 401 |
| GET, POST | `/api/admin/cursos` | Lista todos (inclusive inativos) / cadastra 🔒 | 200, 201, 400, 401, 409 |
| PUT, DELETE | `/api/admin/cursos/:id` | Edita / exclui 🔒 | 200, 204, 400, 401, 404, 409 |
| GET, POST | `/api/admin/perguntas` | Lista todas / cadastra (6 alternativas, uma por perfil) 🔒 | 200, 201, 400, 401 |
| PUT, DELETE | `/api/admin/perguntas/:id` | Edita / exclui (só se nunca respondida; senão, desative) 🔒 | 200, 204, 400, 401, 404, 409 |

🔒 = exige o cabeçalho `Authorization: Bearer <token>`. No Swagger, use o botão **Authorize** com o token do login.

Limite de requisições (`@nestjs/throttler`): 120 por minuto por IP; 20 por minuto no envio de respostas; **5 por minuto no login** (contra força bruta).

## Segurança

Baseada no **OWASP Top 10**:

- **SQL Injection**: acesso ao banco só pelo Prisma (consultas parametrizadas).
- **XSS**: o React escapa o conteúdo (o projeto não usa `dangerouslySetInnerHTML`). O site envia uma **Content-Security-Policy** restrita (`frontend/vercel.json`): só roda script, estilo e chamadas do próprio domínio, e não pode ser aberto dentro de iframe (`frame-ancestors 'none'`, contra clickjacking). A API usa `helmet`. Também vão `Permissions-Policy` (sem câmera, microfone e localização), `X-Content-Type-Options`, `Referrer-Policy` e HSTS. Um teste E2E confere os cabeçalhos e falha se alguma página violar a CSP.
- **Autenticação** (`@nestjs/authentication`): guard global — toda rota exige JWT, exceto as marcadas com `@Public()` (quiz, cursos, health, login). O token é assinado com `JWT_SECRET` (mínimo de 32 bytes, gerado pelo Render), vale 1 h e o administrador é recarregado do banco a cada requisição (removido = token sem efeito na hora).
- **Login**: mesma resposta e mesmo tempo para e-mail inexistente e senha errada (não revela quais e-mails existem); 5 tentativas por minuto por IP.
- **CSRF**: autenticação por token JWT no cabeçalho `Authorization` (não por cookie de sessão). No navegador, o token fica no `sessionStorage` da aba e some ao fechá-la.
- **Validação de entrada**: `ValidationPipe` global com `whitelist` e `forbidNonWhitelisted` (campos não previstos são rejeitados); IDs de resultado validados como UUID; respostas conferidas contra as perguntas do banco.
- **Abuso / força bruta**: limite de requisições por IP (`@nestjs/throttler`), com o IP real do visitante lido do proxy (`trust proxy`).
- **Senhas**: armazenadas só como hash **scrypt** (algoritmo recomendado pela OWASP, com sal aleatório). Nenhuma senha fica no código: o primeiro administrador vem das variáveis `ADMIN_*`.
- **HTTPS** em todos os serviços publicados.
- **Segredos**: em variáveis de ambiente (painel do Render e segredos do GitHub). O `.env` está no `.gitignore`; só o `.env.example` (sem valores reais) é versionado. Ao iniciar, a API confere as variáveis (`backend/src/config/ambiente.ts`): `JWT_SECRET` com menos de 32 bytes ou `DATABASE_URL` inválida impedem a API de subir, com mensagem que nunca mostra o valor.
- **Dependências**: `npm audit` roda no CI e o Dependabot abre Pull Requests com atualizações. Análise de 04/12/2026: o site não tem nenhuma vulnerabilidade conhecida; na API, as 3 apontadas (nível alto) estão no `effect`, usado só pelo Prisma CLI durante o build/migrations, nunca em código que recebe dados do usuário. A "correção" automática rebaixaria o Prisma para a versão 6 (incompatível), então o risco foi aceito e o CI bloqueia apenas vulnerabilidades críticas.
- **Erros**: respostas não expõem detalhes internos (ex.: `/api/health` não mostra a mensagem do banco).
- **LGPD**: o quiz é anônimo — nenhum dado pessoal do estudante é coletado.

## Acessibilidade, Mobile First e performance

- Layout pensado primeiro para celular e ampliado para telas maiores (Tailwind, breakpoints `sm:`/`md:`).
- HTML semântico, `lang="pt-BR"`, link "Pular para o conteúdo", foco visível, navegação por teclado (o foco vai para o enunciado a cada pergunta), `role="status"`/`alert` para leitores de tela e contraste segundo a **WCAG 2.1 AA** — conferido automaticamente pelo axe-core nos testes E2E, no desktop e no celular.
- Respeita `prefers-reduced-motion` (sem animações para quem pede).
- **Code splitting**: só a página inicial vai no pacote principal; quiz, resultado, catálogo e o painel do administrador são baixados quando abertos (`frontend/src/rotas.tsx`). O estudante nunca baixa o código do painel. CSS final pequeno (Tailwind gera só as classes usadas, ~6 KB comprimido).
- **Sem cascata de requisições**: perguntas e alternativas chegam numa única chamada; TanStack Query guarda as respostas em cache no navegador.
- **Lighthouse** (Google), site publicado, 04/12/2026: **Desempenho 100, Acessibilidade 100, Boas práticas 100** no celular e no computador (primeira pintura em 1,1 s no celular simulado). SEO estava em 91 por falta do `robots.txt`, já adicionado junto com o `sitemap.xml`.

## Testes e integração contínua

| Comando | Onde | O que testa |
|---|---|---|
| `npm test` | `backend/` | Testes unitários (Vitest) |
| `npm run test:e2e` | `backend/` | Rotas da API de ponta a ponta (Supertest) |
| `npm test` | `frontend/` | Telas React: quiz completo, resultado, filtros do catálogo, login e painel do admin, erros (Vitest + Testing Library) |
| `npm run test:e2e` | `frontend/` | **E2E com Playwright**: sobe a API real + banco PostgreSQL + site compilado e testa no navegador (desktop e celular Pixel 7): quiz completo, link do resultado, andamento salvo, uso só com teclado, catálogo, 404, login/painel/sair do admin, **acessibilidade WCAG 2.1 AA com axe-core** em todas as páginas e **segurança** (cabeçalhos, nenhuma violação da CSP, robots.txt) |

Total: 35 testes na API (26 unitários + 9 e2e), 13 de telas e 38 E2E com Playwright (19 cenários × desktop e celular; 2 pulados de propósito no celular por usarem teclado físico).

O workflow `.github/workflows/ci.yml` roda em todo Pull Request e em todo push na `main`:

1. **Back-end**: `npm audit`, lint, build, testes unitários e e2e da API.
2. **Front-end**: `npm audit`, lint, testes de componentes e build.
3. **E2E**: cria um PostgreSQL 17 descartável, aplica as migrations, roda o seed e executa o Playwright (desktop e celular). Se falhar, o relatório com capturas de tela fica disponível como artefato do job.

Para rodar o E2E localmente: com o banco ligado e `backend/.env` preenchido (incluindo `ADMIN_EMAIL`/`ADMIN_SENHA`), execute uma vez `npx playwright install chromium` e depois `npm run test:e2e` em `frontend/`.

## Como rodar localmente

Pré-requisitos: **Node.js 24 LTS** e **Git**.

```bash
git clone https://github.com/mariagramosa/quiz_vocacional_desweb.git
cd quiz_vocacional_desweb

# API
cd backend
cp .env.example .env      # preencha DATABASE_URL (veja abaixo)
npm install
npx prisma migrate deploy # cria as tabelas
npm run db:seed           # carrega perfis, cursos, perguntas e o admin (ADMIN_* do .env)
npm run start:dev         # http://localhost:3000/api/docs

# Front-end (em outro terminal)
cd frontend
npm install
npm run dev               # http://localhost:5173 (repassa /api para a porta 3000)
```

**Banco para desenvolvimento**: use um *branch* de desenvolvimento no Neon ou um PostgreSQL local sem Docker com `npx prisma dev --name quiz-vocacional --detach` (dentro de `backend/`). Esse comando mostra uma URL `postgres://...` para colocar em `DATABASE_URL`; `npx prisma dev stop quiz-vocacional` desliga o banco.

## Implantação (deploy)

Publicado em 04/12/2026. Como foi feito:

1. **Neon** (banco): projeto `quiz-vocacional`, PostgreSQL, região AWS São Paulo. A string de conexão usada é a **sem pooling** (sem `-pooler` no endereço), porque as migrations do Prisma precisam de conexão direta.
2. **Render** (API): *New → Web Service → Public Git Repository* com este repositório, com as configurações do [`render.yaml`](render.yaml):
   - Branch `main`, Root Directory `backend`, região Virginia, plano Free.
   - Build: `npm ci --include=dev && npm run build && npx prisma migrate deploy && npm run db:seed` (instala, compila, aplica as migrations e carrega/atualiza os dados).
   - Start: `npm run start:prod`. Health Check Path: `/api/health/ping`.
   - Variáveis da tabela abaixo; o `JWT_SECRET` foi gerado pelo botão *Generate* do Render.
   - Em *Settings → Deploy Hook*, a URL secreta do hook foi guardada no segredo `RENDER_DEPLOY_HOOK` do GitHub.
3. **Vercel** (site): projeto `quiz-vocacional-ceub`, publicado com a CLI oficial a partir da pasta `frontend` (o `frontend/vercel.json` repassa `/api/*` para o Render e define os cabeçalhos de segurança).
   - Um token da Vercel (*Account Settings → Tokens*) foi guardado no segredo `VERCEL_TOKEN` do GitHub.
4. **Deploy automático** ([`deploy.yml`](.github/workflows/deploy.yml)): a cada merge na `main`, quando o CI passa, o GitHub Actions dispara o deploy da API no Render (pelo Deploy Hook) e publica o site na Vercel (pela CLI). Também pode ser rodado à mão em *Actions → Deploy → Run workflow*.
5. **UptimeRobot**: monitor HTTP em `https://quiz-vocacional-ceub.vercel.app/api/health/ping` a cada 5 min, para a API não adormecer. O workflow `keep-alive.yml` faz o mesmo como reserva quando a variável `HEALTH_URL` está definida no repositório.

### Variáveis de ambiente

| Variável | Onde | Descrição |
|---|---|---|
| `DATABASE_URL` | Render | String de conexão do Neon (`sslmode=require`) |
| `NODE_VERSION` | Render | `24` |
| `NODE_ENV` | Render | `production` |
| `JWT_SECRET` | Render (gerado automaticamente) | Chave que assina os JWT; no mínimo 32 bytes |
| `ADMIN_EMAIL`, `ADMIN_NOME`, `ADMIN_SENHA` | Render | Primeiro administrador, criado pelo seed se não existir (senha com 12+ caracteres) |
| `CORS_ORIGINS` | Render (opcional) | Só se o front chamar a API sem o proxy da Vercel |
| `RENDER_DEPLOY_HOOK`, `VERCEL_TOKEN` | GitHub (segredos do repositório) | Usados pelo deploy automático (`deploy.yml`) |
| `HEALTH_URL` | GitHub (variável do repositório) | URL de `/api/health/ping` usada pelo keep-alive |

## Fluxo de trabalho no Git

Duas pessoas trabalham no repositório, então:

- A branch `main` é a versão publicada — **ninguém faz push direto nem `push --force` nela** depois do commit inicial.
- Cada tarefa ganha uma branch (`feat/quiz`, `fix/layout-resultado`...) criada a partir da `main` atualizada (`git pull`).
- A integração é feita por **Pull Request**, com o CI passando, e revisada pela outra pessoa.
- Antes de abrir o PR: `git pull origin main` na sua branch para resolver conflitos localmente.

## Skills

Conforme a proposta da disciplina ("Criar skills – Front End / Back End"), o projeto tem *skills*: guias que
reúnem as regras de cada parte do sistema, aplicadas a este código.

| Skill | Onde | Conteúdo |
|---|---|---|
| `quiz-frontend` (criada pela equipe) | `frontend/.claude/skills/` | Acessibilidade WCAG 2.1 AA, Mobile First, performance (code splitting), comunicação com a API por JWT, segurança no navegador (CSP, XSS) e testes |
| `quiz-design` (criada pela equipe) | `frontend/.claude/skills/` | UI/UX: identidade visual, paleta com contraste AA, tipografia, componentes e padrões de tela, para evitar layout genérico |
| `quiz-backend` (criada pela equipe) | `backend/.claude/skills/` | Módulos NestJS, HTTP (métodos, status, cabeçalhos, CORS, cookies), Swagger, Prisma e padrão `tbl_NNN_nome`, OWASP, hash de senha, JWT e segredos |
| `nestjs`, `nestjs-auth`, `nestjs-data`, `nestjs-feature`, `nestjs-testing`, `nestjs-production` (oficiais, pacote `@nestjs/skills`) | `backend/.claude/skills/` | Boas práticas do framework NestJS |

## Documentação do projeto

| Documento | Conteúdo |
|---|---|
| Este README | Visão completa: tecnologias, arquitetura, hospedagem, banco, rotas, segurança, testes, deploy e como rodar |
| [Documento de arquitetura](docs/documento-de-arquitetura.pdf) ([versão Word](docs/documento-de-arquitetura.docx)) | Documento de Arquitetura de Sistema Web, versão 1.3: requisitos, camadas, componentes, fluxo de dados, segurança, escalabilidade, ambientes e decisões arquiteturais (ADRs) |
| [Swagger](https://quiz-vocacional-ceub.vercel.app/api/docs) | Todas as rotas da API, com exemplos, status de resposta e teste direto no navegador |
| [CHANGELOG](CHANGELOG.md) | O que mudou em cada versão (`v0.1.0` a `v1.1.0`) |
| Skills (`.claude/skills/`) | Regras de front-end, design e back-end aplicadas ao projeto |

## Histórico

| Data | Etapa |
|---|---|
| 30/11/2026 | Estrutura inicial: NestJS + Prisma + Swagger, React + Vite + Tailwind, CI e configuração de deploy |
| 30/11/2026 | Quiz completo: dados dos 24 cursos presenciais, 12 perguntas RIASEC, rotas de cursos/quiz/resultados com limite de requisições, telas de início, quiz, resultado (PDF e link) e catálogo; testes unitários, e2e e de telas |
| 30/11/2026 | Administrador: login com JWT (`@nestjs/authentication`, senha em scrypt, limite de tentativas), painel com resumo e cadastro de cursos e perguntas; testes de autenticação |
| 30/11/2026 | Testes E2E com Playwright (desktop e celular) e acessibilidade com axe-core; job E2E no CI com PostgreSQL |
| 04/12/2026 | Rota `/api/health/ping` (keep-alive sem consultar o banco) e deploy em produção: Neon, Render e Vercel |
| 04/12/2026 | Deploy automático pelo GitHub Actions após o CI |
| 04/12/2026 | Revisão geral: code splitting, Content-Security-Policy, robots.txt/sitemap, conferência das variáveis de ambiente, `npm audit` no CI, Dependabot e skills próprias de front-end, design e back-end |

As versões estão detalhadas no [CHANGELOG](CHANGELOG.md) e marcadas com *tags* no Git (`git tag` lista todas).
