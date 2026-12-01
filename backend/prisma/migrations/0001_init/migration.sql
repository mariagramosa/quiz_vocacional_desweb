-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "tbl_001_administradores" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(120) NOT NULL,
    "email" VARCHAR(180) NOT NULL,
    "senha_hash" VARCHAR(255) NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tbl_001_administradores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_002_areas" (
    "id" SERIAL NOT NULL,
    "codigo" CHAR(1) NOT NULL,
    "nome" VARCHAR(60) NOT NULL,
    "descricao" TEXT NOT NULL,

    CONSTRAINT "tbl_002_areas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_003_cursos" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(150) NOT NULL,
    "slug" VARCHAR(160) NOT NULL,
    "descricao" TEXT NOT NULL,
    "grau" VARCHAR(40) NOT NULL,
    "duracao_semestres" INTEGER NOT NULL,
    "turnos" VARCHAR(80) NOT NULL,
    "campus" VARCHAR(80) NOT NULL,
    "modalidade" VARCHAR(40) NOT NULL,
    "link_oficial" VARCHAR(300),
    "ativo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "tbl_003_cursos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_004_curso_area" (
    "curso_id" INTEGER NOT NULL,
    "area_id" INTEGER NOT NULL,
    "peso" SMALLINT NOT NULL DEFAULT 1,

    CONSTRAINT "tbl_004_curso_area_pkey" PRIMARY KEY ("curso_id","area_id")
);

-- CreateTable
CREATE TABLE "tbl_005_perguntas" (
    "id" SERIAL NOT NULL,
    "enunciado" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "ativa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "tbl_005_perguntas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_006_alternativas" (
    "id" SERIAL NOT NULL,
    "pergunta_id" INTEGER NOT NULL,
    "area_id" INTEGER NOT NULL,
    "texto" TEXT NOT NULL,
    "peso" SMALLINT NOT NULL DEFAULT 1,

    CONSTRAINT "tbl_006_alternativas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_007_resultados" (
    "id" UUID NOT NULL,
    "codigo_perfil" VARCHAR(6) NOT NULL,
    "pontuacao" JSONB NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tbl_007_resultados_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_008_respostas" (
    "id" SERIAL NOT NULL,
    "resultado_id" UUID NOT NULL,
    "pergunta_id" INTEGER NOT NULL,
    "alternativa_id" INTEGER NOT NULL,

    CONSTRAINT "tbl_008_respostas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tbl_001_administradores_email_key" ON "tbl_001_administradores"("email");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_002_areas_codigo_key" ON "tbl_002_areas"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_003_cursos_slug_key" ON "tbl_003_cursos"("slug");

-- AddForeignKey
ALTER TABLE "tbl_004_curso_area" ADD CONSTRAINT "tbl_004_curso_area_curso_id_fkey" FOREIGN KEY ("curso_id") REFERENCES "tbl_003_cursos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_004_curso_area" ADD CONSTRAINT "tbl_004_curso_area_area_id_fkey" FOREIGN KEY ("area_id") REFERENCES "tbl_002_areas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_006_alternativas" ADD CONSTRAINT "tbl_006_alternativas_pergunta_id_fkey" FOREIGN KEY ("pergunta_id") REFERENCES "tbl_005_perguntas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_006_alternativas" ADD CONSTRAINT "tbl_006_alternativas_area_id_fkey" FOREIGN KEY ("area_id") REFERENCES "tbl_002_areas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_008_respostas" ADD CONSTRAINT "tbl_008_respostas_resultado_id_fkey" FOREIGN KEY ("resultado_id") REFERENCES "tbl_007_resultados"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_008_respostas" ADD CONSTRAINT "tbl_008_respostas_pergunta_id_fkey" FOREIGN KEY ("pergunta_id") REFERENCES "tbl_005_perguntas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_008_respostas" ADD CONSTRAINT "tbl_008_respostas_alternativa_id_fkey" FOREIGN KEY ("alternativa_id") REFERENCES "tbl_006_alternativas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
