// Carga inicial do banco (perfis RIASEC, cursos e perguntas).
// Pode rodar várias vezes sem duplicar nada: `npm run db:seed`.
// - Áreas e cursos: criados ou atualizados (pelo código / slug).
// - Perguntas: criadas só se o banco ainda não tiver nenhuma, para não apagar
//   alternativas já usadas em resultados salvos.
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { AREAS, CURSOS, PERGUNTAS, type CodigoArea } from './dados.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const ORDEM: CodigoArea[] = ['R', 'I', 'A', 'S', 'E', 'C'];

async function main() {
  const idDaArea = new Map<CodigoArea, number>();
  for (const area of AREAS) {
    const salva = await prisma.area.upsert({
      where: { codigo: area.codigo },
      update: { nome: area.nome, descricao: area.descricao },
      create: area,
    });
    idDaArea.set(area.codigo, salva.id);
  }

  for (const { areas, ...curso } of CURSOS) {
    const salvo = await prisma.curso.upsert({
      where: { slug: curso.slug },
      update: curso,
      create: curso,
    });
    await prisma.$transaction([
      prisma.cursoArea.deleteMany({ where: { cursoId: salvo.id } }),
      prisma.cursoArea.createMany({
        data: Object.entries(areas).map(([codigo, peso]) => ({
          cursoId: salvo.id,
          areaId: idDaArea.get(codigo as CodigoArea)!,
          peso,
        })),
      }),
    ]);
  }

  const totalPerguntas = await prisma.pergunta.count();
  if (totalPerguntas === 0) {
    for (const [indice, pergunta] of PERGUNTAS.entries()) {
      // Gira a ordem das alternativas a cada pergunta para o perfil não ficar sempre na mesma posição.
      const deslocamento = (indice * 5) % ORDEM.length;
      const ordem = [...ORDEM.slice(deslocamento), ...ORDEM.slice(0, deslocamento)];
      await prisma.pergunta.create({
        data: {
          enunciado: pergunta.enunciado,
          ordem: indice + 1,
          alternativas: {
            create: ordem.map((codigo) => ({
              texto: pergunta.alternativas[codigo],
              areaId: idDaArea.get(codigo)!,
            })),
          },
        },
      });
    }
  }

  console.log(
    `Seed concluído: ${AREAS.length} áreas, ${CURSOS.length} cursos, ` +
      (totalPerguntas === 0 ? `${PERGUNTAS.length} perguntas criadas.` : `perguntas mantidas (${totalPerguntas}).`),
  );
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
