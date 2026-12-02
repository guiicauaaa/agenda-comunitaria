import type {
  Inscricao,
  NovaInscricao,
  Paginado,
  ResumoInscricoes,
  StatusInscricao,
} from "../../src/domain/tipos";
import type { FiltroInscricoes, IInscricaoRepository } from "../../src/repositories/interfaces";
import { normalizar, soDigitos } from "../../src/util/texto";

export class InscricaoRepositoryFake implements IInscricaoRepository {
  private inscricoes: Inscricao[] = [];
  private proximoId = 1;

  async listar(atividadeId: number, filtro: FiltroInscricoes): Promise<Paginado<Inscricao>> {
    const busca = normalizar(filtro.busca ?? "");
    const digitos = soDigitos(filtro.busca ?? "");

    const encontradas = this.daAtividade(atividadeId)
      .filter((inscricao) => !filtro.status || inscricao.status === filtro.status)
      .filter(
        (inscricao) =>
          normalizar(inscricao.nome).includes(busca) ||
          (digitos !== "" && inscricao.telefone.includes(digitos)),
      );

    const comeco = (filtro.pagina - 1) * filtro.tamanho;
    return {
      itens: encontradas.slice(comeco, comeco + filtro.tamanho),
      total: encontradas.length,
      pagina: filtro.pagina,
      tamanho: filtro.tamanho,
    };
  }

  async listarConfirmadas(atividadeIds: number[]): Promise<Inscricao[]> {
    return this.inscricoes
      .filter((inscricao) => atividadeIds.includes(inscricao.atividadeId))
      .filter((inscricao) => inscricao.status === "CONFIRMADA")
      .sort((a, b) => normalizar(a.nome).localeCompare(normalizar(b.nome)) || a.id - b.id);
  }

  async buscarPorId(id: number): Promise<Inscricao | null> {
    return this.inscricoes.find((inscricao) => inscricao.id === id) ?? null;
  }

  async buscarPorCodigo(codigo: string): Promise<Inscricao | null> {
    return this.inscricoes.find((inscricao) => inscricao.codigo === codigo) ?? null;
  }

  async buscarAtiva(
    atividadeId: number,
    telefone: string,
    nome: string,
  ): Promise<Inscricao | null> {
    const procurado = normalizar(nome);
    return (
      this.daAtividade(atividadeId).find(
        (inscricao) =>
          inscricao.status !== "CANCELADA" &&
          inscricao.telefone === telefone &&
          normalizar(inscricao.nome) === procurado,
      ) ?? null
    );
  }

  async contar(atividadeId: number, status?: StatusInscricao): Promise<number> {
    return this.daAtividade(atividadeId).filter(
      (inscricao) => !status || inscricao.status === status,
    ).length;
  }

  async posicaoNaEspera(inscricao: Inscricao): Promise<number> {
    const naFrente = this.daAtividade(inscricao.atividadeId).filter(
      (outra) => outra.status === "ESPERA" && outra.id < inscricao.id,
    );
    return naFrente.length + 1;
  }

  async proximasDaEspera(atividadeId: number, quantidade: number): Promise<Inscricao[]> {
    return this.daAtividade(atividadeId)
      .filter((inscricao) => inscricao.status === "ESPERA")
      .slice(0, quantidade);
  }

  async criar(dados: NovaInscricao): Promise<Inscricao> {
    const inscricao = { id: this.proximoId++, criadaEm: new Date(), promovidaEm: null, ...dados };
    this.inscricoes.push(inscricao);
    return inscricao;
  }

  async atualizar(
    id: number,
    dados: Partial<Pick<Inscricao, "status" | "promovidaEm">>,
  ): Promise<Inscricao> {
    const posicao = this.inscricoes.findIndex((inscricao) => inscricao.id === id);
    this.inscricoes[posicao] = { ...this.inscricoes[posicao], ...dados };
    return this.inscricoes[posicao];
  }

  async excluir(id: number): Promise<void> {
    this.inscricoes = this.inscricoes.filter((inscricao) => inscricao.id !== id);
  }

  async resumir(atividadeIds: number[]): Promise<ResumoInscricoes[]> {
    return atividadeIds.map((atividadeId) => {
      const todas = this.daAtividade(atividadeId);
      const comStatus = (status: StatusInscricao) =>
        todas.filter((inscricao) => inscricao.status === status).length;

      return {
        atividadeId,
        confirmadas: comStatus("CONFIRMADA"),
        espera: comStatus("ESPERA"),
        canceladas: comStatus("CANCELADA"),
        peloSite: todas.filter((inscricao) => inscricao.origem === "SITE").length,
        pelaEquipe: todas.filter((inscricao) => inscricao.origem === "EQUIPE").length,
      };
    });
  }

  // em ordem de chegada, como no banco
  private daAtividade(atividadeId: number): Inscricao[] {
    return this.inscricoes
      .filter((inscricao) => inscricao.atividadeId === atividadeId)
      .sort((a, b) => a.id - b.id);
  }
}
