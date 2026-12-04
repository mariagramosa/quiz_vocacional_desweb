---
name: quiz-design
description: Identidade visual e UI/UX do Quiz Vocacional CEUB - paleta com contraste AA, tipografia, componentes (botões, campos, cartões), tom de voz e padrões de tela para evitar layout genérico. Use ao desenhar ou alterar a aparência de qualquer tela em frontend/.
---

# Design de interface do Quiz Vocacional

Skill de UI/UX criada pela equipe ("Design de interface: skills de UI/UX para evitar layouts genéricos").
O público é quem acabou de sair do Ensino Médio, quase sempre no celular: a interface deve ser
acolhedora, direta e com cara própria, não um painel corporativo cinza.

## Direção visual

- **Identidade**: roxo profundo (`marca`) com destaque magenta (`destaque`), inspirados nas cores do CEUB, sobre fundo levemente lilás (`fundo`). Nada de gradientes aleatórios ou cores fora do tema.
- **Hierarquia forte**: um herói por página (faixa roxa com degradê sutil da própria marca, `from-marca to-[#6b1a70]`, e título branco grande), seguido de conteúdo em cartões brancos com borda suave (`border-borda`, `rounded-2xl`).
- **O resultado é a estrela**: o código do perfil (ex.: "RIA") aparece grande, em destaque, com as barras de pontuação e os cursos em cartões com a % de afinidade.
- Evite o "layout genérico": nada de três colunas de ícones iguais, textos de preenchimento ou banco de imagens. Cada bloco precisa responder a uma pergunta do estudante.

## Tokens (definidos em `src/index.css`, `@theme`)

| Token | Valor | Uso |
|---|---|---|
| `marca` | `#4b0f4f` | cabeçalho, títulos, botão secundário |
| `marca-clara` | `#f5ebf6` | fundo de destaque suave, hover |
| `destaque` | `#c2006a` | botão principal, barras de progresso, foco |
| `fundo` | `#faf8fb` | fundo da página |
| `texto` | `#1f1a24` | texto principal |
| `texto-suave` | `#575060` | texto secundário (contraste AA conferido) |
| `borda` | `#e4dce8` | bordas e divisórias |

Cor nova só depois de conferir contraste 4,5:1 com o fundo onde vai aparecer.

## Tipografia

- Fonte do sistema (pilha `Inter, system-ui, ...`): carrega instantâneo e não precisa de fonte externa (a CSP bloqueia).
- Escala: `text-3xl`/`text-4xl font-bold` no título do herói, `text-xl font-semibold` em títulos de seção, `text-base` no corpo, `text-sm text-texto-suave` em apoio. Texto corrido com largura limitada (`max-w-2xl`); página inteira em `max-w-5xl`.

## Componentes (classes em `@layer components`)

- `.botao-primario`: ação principal da tela (uma por tela: "Começar o quiz", "Ver meu resultado").
- `.botao-secundario`: ações de apoio ("Copiar link", "Voltar").
- `.botao-perigo`: excluir, sempre com confirmação.
- `.campo` + `.rotulo`: todo campo de formulário.
- Cartões: `rounded-2xl border border-borda bg-white p-4 md:p-6`.
- Barras: progresso do quiz e afinidade dos cursos em `bg-destaque`, pontuação dos perfis em `bg-marca`, sempre com o número escrito ao lado (a cor nunca é a única informação).

## Padrões de tela

- **Estados sempre desenhados**: carregando (`Carregando`), erro com "Tentar de novo" (`MensagemErro`), contagem de resultados ("3 cursos encontrados", inclusive zero) e mensagem de sucesso (`role="status"`).
- **Quiz**: uma pergunta por tela, barra "Pergunta X de 12", alternativas grandes e clicáveis inteiras, botão "Próxima" só habilitado depois de escolher.
- **Impressão/PDF**: cabeçalho, menu e botões somem (`print:hidden`); cartões não quebram no meio (`.cartao-impressao`).
- **Tom de voz**: português claro, segunda pessoa ("seu perfil", "você"), frases curtas, sem jargão técnico para o estudante. Erros dizem o que aconteceu e o que fazer.

## Checklist antes de entregar uma tela

- [ ] Funciona e fica bonita a 375 px; nada rola na horizontal.
- [ ] Uma ação principal clara; estados de carregando, erro e contagem/vazio desenhados.
- [ ] Só cores e componentes do tema; contraste AA.
- [ ] Passa no axe (`e2e/acessibilidade.spec.ts`) e no Lighthouse.
