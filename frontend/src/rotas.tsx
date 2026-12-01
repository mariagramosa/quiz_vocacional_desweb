import type { RouteObject } from 'react-router'
import { Layout } from './componentes/Layout'
import { Cursos } from './paginas/Cursos'
import { Inicio } from './paginas/Inicio'
import { NaoEncontrado } from './paginas/NaoEncontrado'
import { Quiz } from './paginas/Quiz'
import { Resultado } from './paginas/Resultado'

export const rotas: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { index: true, element: <Inicio /> },
      { path: 'quiz', element: <Quiz /> },
      { path: 'resultado/:id', element: <Resultado /> },
      { path: 'cursos', element: <Cursos /> },
      { path: '*', element: <NaoEncontrado /> },
    ],
  },
]
