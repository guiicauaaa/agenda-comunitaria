-- CreateEnum
CREATE TYPE "TipoAtividade" AS ENUM ('OFICINA', 'EVENTO');

-- CreateEnum
CREATE TYPE "StatusAtividade" AS ENUM ('RASCUNHO', 'PUBLICADA', 'CANCELADA');

-- CreateTable
CREATE TABLE "Atividade" (
    "id" SERIAL NOT NULL,
    "tipo" "TipoAtividade" NOT NULL,
    "titulo" TEXT NOT NULL,
    "tituloBusca" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "local" TEXT NOT NULL,
    "inicio" TIMESTAMP(3) NOT NULL,
    "fim" TIMESTAMP(3) NOT NULL,
    "vagas" INTEGER,
    "status" "StatusAtividade" NOT NULL DEFAULT 'RASCUNHO',
    "criadaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Atividade_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Encontro" (
    "id" SERIAL NOT NULL,
    "atividadeId" INTEGER NOT NULL,
    "inicio" TIMESTAMP(3) NOT NULL,
    "fim" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Encontro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_AtividadeToCategoria" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_AtividadeToCategoria_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "Atividade_status_inicio_idx" ON "Atividade"("status", "inicio");

-- CreateIndex
CREATE INDEX "Encontro_atividadeId_inicio_idx" ON "Encontro"("atividadeId", "inicio");

-- CreateIndex
CREATE INDEX "_AtividadeToCategoria_B_index" ON "_AtividadeToCategoria"("B");

-- AddForeignKey
ALTER TABLE "Encontro" ADD CONSTRAINT "Encontro_atividadeId_fkey" FOREIGN KEY ("atividadeId") REFERENCES "Atividade"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AtividadeToCategoria" ADD CONSTRAINT "_AtividadeToCategoria_A_fkey" FOREIGN KEY ("A") REFERENCES "Atividade"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AtividadeToCategoria" ADD CONSTRAINT "_AtividadeToCategoria_B_fkey" FOREIGN KEY ("B") REFERENCES "Categoria"("id") ON DELETE CASCADE ON UPDATE CASCADE;
