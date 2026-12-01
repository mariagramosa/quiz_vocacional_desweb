// Os 6 perfis RIASEC (Holland) usados no quiz.
export const PERFIS = [
  { codigo: 'R', nome: 'Realista', resumo: 'Prático, gosta de construir e de mexer com as mãos.' },
  { codigo: 'I', nome: 'Investigativo', resumo: 'Curioso, gosta de pesquisar e resolver problemas.' },
  { codigo: 'A', nome: 'Artístico', resumo: 'Criativo, gosta de criar e se expressar.' },
  { codigo: 'S', nome: 'Social', resumo: 'Gosta de ensinar, cuidar e ajudar pessoas.' },
  { codigo: 'E', nome: 'Empreendedor', resumo: 'Gosta de liderar, convencer e negociar.' },
  { codigo: 'C', nome: 'Convencional', resumo: 'Organizado, gosta de ordem, números e processos.' },
] as const

export function nomeDoPerfil(codigo: string): string {
  return PERFIS.find((perfil) => perfil.codigo === codigo)?.nome ?? codigo
}
