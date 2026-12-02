import type {
  Inscricao,
  NovaInscricao,
  Paginado,
  ResumoInscricoes,
  StatusInscricao,
} from "../domain/tipos";
import type { Prisma } from "../generated/prisma/client";
import { normalizar, soDigitos } from "../util/texto";
import type { FiltroInscricoes, IInscricaoRepository } from "./interfaces";

const campos = {
  id: true,
  codigo: true,
  atividadeId: true,
  nome: true,
  telefone: true,
  status: true,
  origem: true,
  criadaEm: true,
  promovidaEm: true,
};

export class PrismaInscricaoRepository implements IInscricaoRepository {
  constructor(private readonly db: Prisma.TransactionClient) {}

  async listar(atividadeId: number, filtro: FiltroInscricoes): Promise<Paginado<Inscricao>> {
    const where: Prisma.InscricaoWhereInput = { atividadeId, status: filtro.status };

    if (filtro.busca) {
      const digitos = soDigitos(filtro.busca);
      where.OR = [{ nomeBusca: { contains: normalizar(filtro.busca) } }];
      if (digitos) where.OR.push({ telefone: { contains: digitos } });
    }

    const itens = await this.db.inscricao.findMany({
      where,
      select: campos,
      orderBy: { id: "asc" },
      skip: (filtro.pagina - 1) * filtro.tamanho,
      take: filtro.tamanho,
    });
    const total = await this.db.inscricao.count({ where });

    return { itens, total, pagina: filtro.pagina, tamanho: filtro.tamanho };
  }

  listarConfirmadas(atividadeIds: number[]): Promise<Inscricao[]> {
    return this.db.inscricao.findMany({
      where: { atividadeId: { in: atividadeIds }, status: "CONFIRMADA" },
      select: campos,
      orderBy: [{ nomeBusca: "asc" }, { id: "asc" }],
    });
  }

  buscarPorId(id: number): Promise<Inscricao | null> {
    return this.db.inscricao.findUnique({ where: { id }, select: campos });
  }

  buscarPorCodigo(codigo: string): Promise<Inscricao | null> {
    return this.db.inscricao.findUnique({ where: { codigo }, select: campos });
  }

  buscarAtiva(atividadeId: number, telefone: string, nome: string): Promise<Inscricao | null> {
    return this.db.inscricao.findFirst({
      where: {
        atividadeId,
        telefone,
        nomeBusca: normalizar(nome),
        status: { not: "CANCELADA" },
      },
      select: campos,
    });
  }

  contar(atividadeId: number, status?: StatusInscricao): Promise<number> {
    return this.db.inscricao.count({ where: { atividadeId, status } });
  }

  async posicaoNaEspera(inscricao: Inscricao): Promise<number> {
    // quem chegou antes tem o id menor
    const naFrente = await this.db.inscricao.count({
      where: { atividadeId: inscricao.atividadeId, status: "ESPERA", id: { lt: inscricao.id } },
    });
    return naFrente + 1;
  }

  proximasDaEspera(atividadeId: number, quantidade: number): Promise<Inscricao[]> {
    return this.db.inscricao.findMany({
      where: { atividadeId, status: "ESPERA" },
      select: campos,
      orderBy: { id: "asc" },
      take: quantidade,
    });
  }

  criar(dados: NovaInscricao): Promise<Inscricao> {
    return this.db.inscricao.create({
      data: { ...dados, nomeBusca: normalizar(dados.nome) },
      select: campos,
    });
  }

  atualizar(
    id: number,
    dados: Partial<Pick<Inscricao, "status" | "promovidaEm">>,
  ): Promise<Inscricao> {
    return this.db.inscricao.update({ where: { id }, data: dados, select: campos });
  }

  async excluir(id: number): Promise<void> {
    await this.db.inscricao.delete({ where: { id } });
  }

  async resumir(atividadeIds: number[]): Promise<ResumoInscricoes[]> {
    // uma consulta só para todas as atividades pedidas
    const grupos = await this.db.inscricao.groupBy({
      by: ["atividadeId", "status", "origem"],
      where: { atividadeId: { in: atividadeIds } },
      _count: { _all: true },
    });

    return atividadeIds.map((atividadeId) => {
      const resumo = {
        atividadeId,
        confirmadas: 0,
        espera: 0,
        canceladas: 0,
        peloSite: 0,
        pelaEquipe: 0,
      };

      for (const grupo of grupos.filter((item) => item.atividadeId === atividadeId)) {
        const quantidade = grupo._count._all;

        if (grupo.status === "CONFIRMADA") resumo.confirmadas += quantidade;
        else if (grupo.status === "ESPERA") resumo.espera += quantidade;
        else resumo.canceladas += quantidade;

        if (grupo.origem === "SITE") resumo.peloSite += quantidade;
        else resumo.pelaEquipe += quantidade;
      }

      return resumo;
    });
  }
}
