---
name: quiz-backend
description: Regras do back-end do Quiz Vocacional CEUB (NestJS 12 + Prisma 7 + PostgreSQL) - organização em módulos, HTTP (métodos, status, cabeçalhos, CORS, cookies), Swagger, migrations e padrão de tabelas tbl_NNN_nome, OWASP Top 10, hash de senha, JWT, validação de entrada e gestão de segredos. Use ao criar ou alterar rotas, serviços, DTOs, tabelas ou configuração em backend/.
---

# Back-end do Quiz Vocacional

Skill criada pela equipe a partir dos critérios da disciplina ("Criar skills - Back End").
Complementa as skills oficiais do NestJS (`nestjs`, `nestjs-auth`, `nestjs-data`, `nestjs-feature`,
`nestjs-testing`, `nestjs-production`), que explicam o framework; esta diz **como este projeto faz**.

## Organização

- Um módulo por assunto em `src/`: `quiz/`, `cursos/`, `admin/`, `auth/`, `health/`, `prisma/`, `config/`.
- Controller só cuida de HTTP (parâmetros, status, uma chamada ao serviço). Regra de negócio fica no serviço (ex.: cálculo RIASEC em `quiz/pontuacao.ts`, função pura e testada).
- Nunca devolva a linha do banco: mapeie para um DTO de resposta (`paraCursoDto`, `SELECAO_CURSO`). Assim campos internos (como `senha_hash`) nunca vazam.
- Imports relativos terminam em `.js` (projeto ESM). Testes com Vitest (`vi.fn()`).

## HTTP

| Situação | Como |
|---|---|
| Ler | `GET`, 200; item inexistente: `NotFoundException` (404) |
| Criar | `POST`, 201 |
| Ação que não cria nada (login) | `POST` + `@HttpCode(200)` |
| Editar | `PUT`, 200 |
| Excluir | `DELETE` + `@HttpCode(204)` (sem corpo) |
| Dados inválidos | 400 automático do `ValidationPipe` |
| Sem token / token inválido | 401 (guard global) |
| Conflito (slug repetido, pergunta já respondida) | `ConflictException` (409) |
| Muitas requisições | 429 (`@nestjs/throttler`) |

- Parâmetros de rota são texto: converta com `ParseIntPipe` (ids numéricos) ou `ParseUUIDPipe` (resultado).
- Prefixo global `/api`. A Vercel repassa `/api/*` para o Render, então site e API ficam na **mesma origem**: CORS fica desligado por padrão (só liga com `CORS_ORIGINS`) e nenhuma rota usa cookie.
- Cabeçalhos de segurança: `helmet()` em `configurarApp` (`main.ts`). `trust proxy` ligado para o limite de requisições enxergar o IP real do visitante.
- Toda rota nova entra no Swagger (`/api/docs`): `@ApiTags`, `@ApiOperation`, `@ApiOkResponse` e os erros possíveis; rotas de admin com `@ApiBearerAuth()`.

## Banco de dados (Prisma)

- Tabelas no padrão **`tbl_NNN_nome`**, com o próximo número livre: hoje vão de `tbl_001_administradores` a `tbl_008_respostas`. No `schema.prisma`, o model fica em português no singular e o `@@map("tbl_009_...")` dá o nome da tabela; colunas em `snake_case` com `@map`.
- Mudou o `schema.prisma`? Crie migration (`npx prisma migrate dev --name descricao`) e versione a pasta `prisma/migrations`. Em produção só roda `prisma migrate deploy` (no build do Render).
- Dados iniciais em `prisma/dados.ts` + `prisma/seed.ts`. O seed precisa ser **idempotente** (roda a cada deploy): use `upsert`, nunca `create` cego.
- Erros do Prisma viram HTTP no serviço: `P2002` (chave duplicada) vira 409, `P2025` (não encontrado) vira 404.

## Segurança (OWASP Top 10)

- **Injeção de SQL**: só Prisma (consultas parametrizadas). `$queryRaw` apenas com template literal, nunca com string concatenada.
- **Validação de entrada**: todo corpo tem DTO com `class-validator`; o `ValidationPipe` global usa `whitelist` + `forbidNonWhitelisted` (campo extra é recusado, o que evita atribuição em massa).
- **Autenticação**: guard global do `@nestjs/authentication`; toda rota exige JWT, exceto as marcadas com `@Public()` (quiz, cursos, health, login). Rota nova de admin não precisa de nada: já nasce protegida.
- **Senhas**: só o hash (`PasswordHasher`, scrypt). No login, verificar o hash **mesmo quando o e-mail não existe** (`credenciais.service.ts`) e responder a mesma mensagem nos dois casos, para não revelar quais e-mails existem.
- **Força bruta e abuso**: `@Throttle` no login (5 por minuto) e no envio do quiz (20 por minuto); limite geral de 120 por minuto.
- **Vazamento de informação**: erros nunca mostram detalhes internos (o `/api/health` responde só "indisponível").
- **Dependências**: `npm audit` no CI e Dependabot semanal.

## JWT e segredos

- Token de acesso de 1 h, assinado com `JWT_SECRET` (mínimo de 32 bytes; o Render gera). Sem refresh token: expirou, novo login.
- O administrador é recarregado do banco a cada requisição (`jwt-admin.provider.ts`): removido = token sem efeito na hora.
- Segredos só em variável de ambiente (painel do Render; `.env` local, nunca versionado). `config/ambiente.ts` confere tudo ao iniciar e a API não sobe com configuração errada. Variável nova: documente no `.env.example` e no README.

## Antes do Pull Request

`npm run lint && npm run build && npm test && npm run test:e2e`. Regra nova = teste novo (unitário para regra de negócio, e2e com Supertest para status HTTP e permissões).
