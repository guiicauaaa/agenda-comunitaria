import type { Organizacao } from "../domain/tipos";
import type { Prisma } from "../generated/prisma/client";
import type { IOrganizacaoRepository } from "./interfaces";

const campos = { nome: true, descricao: true, telefone: true, instagram: true, endereco: true };

export class PrismaOrganizacaoRepository implements IOrganizacaoRepository {
  constructor(private readonly db: Prisma.TransactionClient) {}

  // a tabela tem uma linha só, com id 1. o upsert cria a linha na primeira leitura
  buscar(): Promise<Organizacao> {
    return this.db.organizacao.upsert({
      where: { id: 1 },
      update: {},
      create: { nome: "Minha organização" },
      select: campos,
    });
  }

  salvar(dados: Organizacao): Promise<Organizacao> {
    return this.db.organizacao.upsert({
      where: { id: 1 },
      update: dados,
      create: dados,
      select: campos,
    });
  }
}
