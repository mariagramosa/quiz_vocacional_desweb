// Carga inicial do banco (perfis RIASEC, cursos e perguntas).
// Pode rodar várias vezes sem duplicar nada: `npm run db:seed`.
// - Áreas e cursos: criados ou atualizados (pelo código / slug).
// - Perguntas: criadas só se o banco ainda não tiver nenhuma, para não apagar
//   alternativas já usadas em resultados salvos.
import 'dotenv/config';
import { PasswordHasher } from '@nestjs/authentication';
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

  await criarAdministrador();
}

/**
 * Cria o primeiro administrador a partir das variáveis ADMIN_EMAIL, ADMIN_NOME e
 * ADMIN_SENHA (definidas no painel do Render ou no .env local; nunca no código).
 * Se o e-mail já existir, nada muda (a senha não é sobrescrita).
 */
async function criarAdministrador() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const senha = process.env.ADMIN_SENHA;
  if (!email || !senha) {
    console.log('Administrador: ADMIN_EMAIL/ADMIN_SENHA não definidos, nenhum criado.');
    return;
  }
  if (senha.length < 12) {
    throw new Error('ADMIN_SENHA precisa ter pelo menos 12 caracteres.');
  }
  const existente = await prisma.administrador.findUnique({ where: { email } });
  if (existente) {
    console.log('Administrador: já existe, mantido.');
    return;
  }
  await prisma.administrador.create({
    data: {
      email,
      nome: process.env.ADMIN_NOME?.trim() || 'Administrador',
      senhaHash: await new PasswordHasher().hash(senha),
    },
  });
  console.log('Administrador: criado.');
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
