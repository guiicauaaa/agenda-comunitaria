import { type Atividade, montarAtividade, periodoDosEncontros } from "../domain/Atividade";
import type { NovaAtividade, Paginado, StatusAtividade } from "../domain/tipos";
import type { Prisma } from "../generated/prisma/client";
import { normalizar } from "../util/texto";
import type { FiltroAtividades, IAtividadeRepository } from "./interfaces";

const incluir = {
  categorias: { orderBy: { nome: "asc" } },
  encontros: { orderBy: { inicio: "asc" } },
} satisfies Prisma.AtividadeInclude;

type Linha = Prisma.AtividadeGetPayload<{ include: typeof incluir }>;

function montar(linha: Linha): Atividade {
  const dados = {
    id: linha.id,
    titulo: linha.titulo,
    descricao: linha.descricao,
    local: linha.local,
    inicio: linha.inicio,
    fim: linha.fim,
    status: linha.status,
    categorias: linha.categorias,
    encontros: linha.encontros.map(({ id, inicio, fim }) => ({ id, inicio, fim })),
  };
  return montarAtividade(linha.tipo, dados, linha.vagas);
}

export class PrismaAtividadeRepository implements IAtividadeRepository {
  constructor(private readonly db: Prisma.TransactionClient) {}

  async listar(filtro: FiltroAtividades): Promise<Paginado<Atividade>> {
    const where: Prisma.AtividadeWhereInput = {
      status: filtro.status,
      tituloBusca: filtro.busca ? { contains: normalizar(filtro.busca) } : undefined,
      categorias: filtro.categoriaId ? { some: { id: filtro.categoriaId } } : undefined,
      fim: { gt: filtro.terminaDepoisDe, lte: filtro.terminaAte },
    };

    const linhas = await this.db.atividade.findMany({
      where,
      include: incluir,
      orderBy: [{ inicio: filtro.ordem }, { id: filtro.ordem }],
      skip: (filtro.pagina - 1) * filtro.tamanho,
      take: filtro.tamanho,
    });
    const total = await this.db.atividade.count({ where });

    return { itens: linhas.map(montar), total, pagina: filtro.pagina, tamanho: filtro.tamanho };
  }

  async listarDoPeriodo(de: Date, ate: Date): Promise<Atividade[]> {
    const linhas = await this.db.atividade.findMany({
      where: { inicio: { lte: ate }, fim: { gte: de }, status: { not: "RASCUNHO" } },
      include: incluir,
      orderBy: [{ inicio: "asc" }, { id: "asc" }],
    });
    return linhas.map(montar);
  }

  async buscarPorId(id: number): Promise<Atividade | null> {
    const linha = await this.db.atividade.findUnique({ where: { id }, include: incluir });
    return linha ? montar(linha) : null;
  }

  async travar(id: number): Promise<Atividade | null> {
    // a segunda transação que chegar aqui espera a primeira terminar
    await this.db.$queryRaw`SELECT id FROM "Atividade" WHERE id = ${id} FOR UPDATE`;
    return this.buscarPorId(id);
  }

  async criar(dados: NovaAtividade): Promise<Atividade> {
    const linha = await this.db.atividade.create({
      data: {
        tipo: dados.tipo,
        titulo: dados.titulo,
        tituloBusca: normalizar(dados.titulo),
        descricao: dados.descricao,
        local: dados.local,
        vagas: dados.vagas,
        ...periodoDosEncontros(dados.encontros),
        categorias: { connect: dados.categoriaIds.map((id) => ({ id })) },
        encontros: { create: dados.encontros.map(({ inicio, fim }) => ({ inicio, fim })) },
      },
      include: incluir,
    });
    return montar(linha);
  }

  async atualizar(id: number, dados: NovaAtividade): Promise<Atividade> {
    const mantidos = dados.encontros.filter((encontro) => encontro.id !== undefined);
    const novos = dados.encontros.filter((encontro) => encontro.id === undefined);

    await this.db.encontro.deleteMany({
      where: { atividadeId: id, id: { notIn: mantidos.map((encontro) => encontro.id as number) } },
    });
    for (const { id: encontroId, inicio, fim } of mantidos) {
      await this.db.encontro.update({ where: { id: encontroId }, data: { inicio, fim } });
    }
    await this.db.encontro.createMany({
      data: novos.map(({ inicio, fim }) => ({ atividadeId: id, inicio, fim })),
    });

    const linha = await this.db.atividade.update({
      where: { id },
      data: {
        titulo: dados.titulo,
        tituloBusca: normalizar(dados.titulo),
        descricao: dados.descricao,
        local: dados.local,
        vagas: dados.vagas,
        ...periodoDosEncontros(dados.encontros),
        categorias: { set: dados.categoriaIds.map((categoriaId) => ({ id: categoriaId })) },
      },
      include: incluir,
    });
    return montar(linha);
  }

  async mudarStatus(id: number, status: StatusAtividade): Promise<Atividade> {
    const linha = await this.db.atividade.update({
      where: { id },
      data: { status },
      include: incluir,
    });
    return montar(linha);
  }

  async excluir(id: number): Promise<void> {
    await this.db.atividade.delete({ where: { id } });
  }
}
