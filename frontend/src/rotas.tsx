import type { RouteObject } from 'react-router'
import { AdminCursos } from './admin/AdminCursos'
import { AdminLayout } from './admin/AdminLayout'
import { AdminLogin } from './admin/AdminLogin'
import { AdminPerguntas } from './admin/AdminPerguntas'
import { AdminResumo } from './admin/AdminResumo'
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
      { path: 'admin/login', element: <AdminLogin /> },
      {
        path: 'admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminResumo /> },
          { path: 'cursos', element: <AdminCursos /> },
          { path: 'perguntas', element: <AdminPerguntas /> },
        ],
      },
      { path: '*', element: <NaoEncontrado /> },
    ],
  },
]
