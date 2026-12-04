import type { RouteObject } from 'react-router'
import { Carregando } from './componentes/Estado'
import { Layout } from './componentes/Layout'
import { Inicio } from './paginas/Inicio'
import { NaoEncontrado } from './paginas/NaoEncontrado'

// Code splitting: só a página inicial vem no pacote principal. As outras páginas
// (e todo o painel do administrador) são baixadas apenas quando o usuário as abre,
// então o estudante nunca baixa o código do painel.
export const rotas: RouteObject[] = [
  {
    element: <Layout />,
    // Mostrado enquanto a primeira página aberta ainda está sendo baixada.
    hydrateFallbackElement: <Carregando texto="Carregando…" />,
    children: [
      { index: true, element: <Inicio /> },
      { path: 'quiz', lazy: async () => ({ Component: (await import('./paginas/Quiz')).Quiz }) },
      {
        path: 'resultado/:id',
        lazy: async () => ({ Component: (await import('./paginas/Resultado')).Resultado }),
      },
      { path: 'cursos', lazy: async () => ({ Component: (await import('./paginas/Cursos')).Cursos }) },
      {
        path: 'admin/login',
        lazy: async () => ({ Component: (await import('./admin/AdminLogin')).AdminLogin }),
      },
      {
        path: 'admin',
        lazy: async () => ({ Component: (await import('./admin/AdminLayout')).AdminLayout }),
        children: [
          {
            index: true,
            lazy: async () => ({ Component: (await import('./admin/AdminResumo')).AdminResumo }),
          },
          {
            path: 'cursos',
            lazy: async () => ({ Component: (await import('./admin/AdminCursos')).AdminCursos }),
          },
          {
            path: 'perguntas',
            lazy: async () => ({ Component: (await import('./admin/AdminPerguntas')).AdminPerguntas }),
          },
        ],
      },
      { path: '*', element: <NaoEncontrado /> },
    ],
  },
]
