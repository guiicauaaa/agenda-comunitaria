import type { Prisma } from "../generated/prisma/client";
import type { IPresencaRepository } from "./interfaces";

export class PrismaPresencaRepository implements IPresencaRepository {
  constructor(private readonly db: Prisma.TransactionClient) {}

  // marcar duas vezes não duplica a linha nem dá erro
  async marcar(inscricaoId: number, encontroId: number): Promise<void> {
    await this.db.presenca.upsert({
      where: { inscricaoId_encontroId: { inscricaoId, encontroId } },
      update: {},
      create: { inscricaoId, encontroId },
    });
  }

  async desmarcar(inscricaoId: number, encontroId: number): Promise<void> {
    await this.db.presenca.deleteMany({ where: { inscricaoId, encontroId } });
  }

  async listarDoEncontro(encontroId: number): Promise<number[]> {
    const presencas = await this.db.presenca.findMany({
      where: { encontroId },
      select: { inscricaoId: true },
    });
    return presencas.map((presenca) => presenca.inscricaoId);
  }

  async contarPorInscricao(inscricaoIds: number[]): Promise<Map<number, number>> {
    const grupos = await this.db.presenca.groupBy({
      by: ["inscricaoId"],
      where: { inscricaoId: { in: inscricaoIds } },
      _count: { _all: true },
    });
    return new Map(grupos.map((grupo) => [grupo.inscricaoId, grupo._count._all]));
  }

  async existeNosEncontros(encontroIds: number[]): Promise<boolean> {
    const quantidade = await this.db.presenca.count({ where: { encontroId: { in: encontroIds } } });
    return quantidade > 0;
  }
}
