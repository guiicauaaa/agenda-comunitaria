-- CreateEnum
CREATE TYPE "StatusInscricao" AS ENUM ('CONFIRMADA', 'ESPERA', 'CANCELADA');

-- CreateEnum
CREATE TYPE "OrigemInscricao" AS ENUM ('SITE', 'EQUIPE');

-- CreateTable
CREATE TABLE "Inscricao" (
    "id" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "atividadeId" INTEGER NOT NULL,
    "nome" TEXT NOT NULL,
    "nomeBusca" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,
    "status" "StatusInscricao" NOT NULL,
    "origem" "OrigemInscricao" NOT NULL,
    "criadaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "promovidaEm" TIMESTAMP(3),

    CONSTRAINT "Inscricao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Presenca" (
    "inscricaoId" INTEGER NOT NULL,
    "encontroId" INTEGER NOT NULL,
    "registradaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Presenca_pkey" PRIMARY KEY ("inscricaoId","encontroId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Inscricao_codigo_key" ON "Inscricao"("codigo");

-- CreateIndex
CREATE INDEX "Inscricao_atividadeId_status_idx" ON "Inscricao"("atividadeId", "status");

-- CreateIndex
CREATE INDEX "Presenca_encontroId_idx" ON "Presenca"("encontroId");

-- AddForeignKey
ALTER TABLE "Inscricao" ADD CONSTRAINT "Inscricao_atividadeId_fkey" FOREIGN KEY ("atividadeId") REFERENCES "Atividade"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Presenca" ADD CONSTRAINT "Presenca_inscricaoId_fkey" FOREIGN KEY ("inscricaoId") REFERENCES "Inscricao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Presenca" ADD CONSTRAINT "Presenca_encontroId_fkey" FOREIGN KEY ("encontroId") REFERENCES "Encontro"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
