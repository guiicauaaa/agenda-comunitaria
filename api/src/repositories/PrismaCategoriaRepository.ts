import type { Categoria } from "../domain/tipos";
import type { Prisma } from "../generated/prisma/client";
import type { ICategoriaRepository } from "./interfaces";

export class PrismaCategoriaRepository implements ICategoriaRepository {
  constructor(private readonly db: Prisma.TransactionClient) {}

  listar(): Promise<Categoria[]> {
    return this.db.categoria.findMany({ orderBy: { nome: "asc" } });
  }

  buscarPorIds(ids: number[]): Promise<Categoria[]> {
    return this.db.categoria.findMany({ where: { id: { in: ids } }, orderBy: { nome: "asc" } });
  }

  buscarPorNome(nome: string): Promise<Categoria | null> {
    return this.db.categoria.findFirst({ where: { nome: { equals: nome, mode: "insensitive" } } });
  }

  criar(nome: string): Promise<Categoria> {
    return this.db.categoria.create({ data: { nome } });
  }

  async excluir(id: number): Promise<void> {
    await this.db.categoria.delete({ where: { id } });
  }
}
