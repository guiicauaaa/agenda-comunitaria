import { InscricaoDuplicadaErro, NaoEncontradoErro } from "../domain/erros";
import type {
  Inscricao,
  InscricaoPublica,
  InscricaoSaida,
  OrigemInscricao,
  Paginado,
} from "../domain/tipos";
import type {
  FiltroInscricoes,
  IAtividadeRepository,
  IInscricaoRepository,
  IPresencaRepository,
  ITransacao,
} from "../repositories/interfaces";
import { gerarCodigo } from "../util/codigo";
import { preencherVagas } from "./preencherVagas";

export type DadosInscricao = { nome: string; telefone: string };

export class InscricaoService {
  constructor(
    private readonly atividades: IAtividadeRepository,
    private readonly inscricoes: IInscricaoRepository,
    private readonly presencas: IPresencaRepository,
    private readonly transacao: ITransacao,
    private readonly agora: () => Date = () => new Date(),
  ) {}

  async inscreverPeloSite(atividadeId: number, dados: DadosInscricao): Promise<InscricaoPublica> {
    const inscricao = await this.inscrever(atividadeId, dados, "SITE");
    return this.montarPublica(inscricao);
  }

  async inscreverPelaEquipe(atividadeId: number, dados: DadosInscricao): Promise<InscricaoSaida> {
    const inscricao = await this.inscrever(atividadeId, dados, "EQUIPE");
    return semCodigo(inscricao, 0);
  }

  async buscarPorCodigo(codigo: string): Promise<InscricaoPublica> {
    const inscricao = await this.inscricoes.buscarPorCodigo(codigo);
    if (!inscricao) {
      throw new NaoEncontradoErro("Inscrição não encontrada.");
    }
    return this.montarPublica(inscricao);
  }

  async cancelarPorCodigo(codigo: string): Promise<InscricaoPublica> {
    const inscricao = await this.inscricoes.buscarPorCodigo(codigo);
    if (!inscricao) {
      throw new NaoEncontradoErro("Inscrição não encontrada.");
    }
    const { cancelada } = await this.cancelarNaTransacao(inscricao.id);
    return this.montarPublica(cancelada);
  }

  async cancelar(id: number): Promise<{ inscricao: InscricaoSaida; promovidas: InscricaoSaida[] }> {
    const { cancelada, promovidas } = await this.cancelarNaTransacao(id);
    const [inscricao] = await this.comPresencas([cancelada]);
    return { inscricao, promovidas: await this.comPresencas(promovidas) };
  }

  // atende o pedido de apagar os dados: a linha sai do banco, com as presenças
  apagar(id: number): Promise<void> {
    return this.transacao.executar(async (repos) => {
      const inscricao = await repos.inscricoes.buscarPorId(id);
      if (!inscricao) {
        throw new NaoEncontradoErro("Inscrição não encontrada.");
      }

      const atividade = await repos.atividades.travar(inscricao.atividadeId);
      await repos.inscricoes.excluir(id);

      const agora = this.agora();
      if (atividade?.dados.status === "PUBLICADA" && !atividade.terminou(agora)) {
        await preencherVagas(repos, atividade, agora);
      }
    });
  }

  async listar(atividadeId: number, filtro: FiltroInscricoes): Promise<Paginado<InscricaoSaida>> {
    if (!(await this.atividades.buscarPorId(atividadeId))) {
      throw new NaoEncontradoErro("Atividade não encontrada.");
    }
    const pagina = await this.inscricoes.listar(atividadeId, filtro);
    return { ...pagina, itens: await this.comPresencas(pagina.itens) };
  }

  private inscrever(
    atividadeId: number,
    dados: DadosInscricao,
    origem: OrigemInscricao,
  ): Promise<Inscricao> {
    return this.transacao.executar(async (repos) => {
      // com a linha travada, duas inscrições na mesma atividade contam as vagas uma de cada vez
      const atividade = await repos.atividades.travar(atividadeId);
      if (!atividade || atividade.dados.status === "RASCUNHO") {
        throw new NaoEncontradoErro("Atividade não encontrada.");
      }

      atividade.conferirInscricao(origem, this.agora());

      if (await repos.inscricoes.buscarAtiva(atividadeId, dados.telefone, dados.nome)) {
        throw new InscricaoDuplicadaErro();
      }

      // quem decide entre confirmada e lista de espera é o tipo da atividade
      const confirmadas = await repos.inscricoes.contar(atividadeId, "CONFIRMADA");
      return repos.inscricoes.criar({
        atividadeId,
        codigo: gerarCodigo(),
        nome: dados.nome,
        telefone: dados.telefone,
        status: atividade.statusDaNovaInscricao(confirmadas),
        origem,
      });
    });
  }

  private cancelarNaTransacao(
    id: number,
  ): Promise<{ cancelada: Inscricao; promovidas: Inscricao[] }> {
    return this.transacao.executar(async (repos) => {
      const inscricao = await repos.inscricoes.buscarPorId(id);
      if (!inscricao) {
        throw new NaoEncontradoErro("Inscrição não encontrada.");
      }

      const atividade = await repos.atividades.travar(inscricao.atividadeId);
      if (!atividade) {
        throw new NaoEncontradoErro("Atividade não encontrada.");
      }

      // cancelar duas vezes não é erro: cobre o toque duplo no celular
      if (inscricao.status === "CANCELADA") {
        return { cancelada: inscricao, promovidas: [] };
      }

      const agora = this.agora();
      atividade.conferirAtiva(agora);

      const cancelada = await repos.inscricoes.atualizar(id, { status: "CANCELADA" });
      const promovidas = await preencherVagas(repos, atividade, agora);
      return { cancelada, promovidas };
    });
  }

  private async montarPublica(inscricao: Inscricao): Promise<InscricaoPublica> {
    const atividade = await this.atividades.buscarPorId(inscricao.atividadeId);
    if (!atividade) {
      throw new NaoEncontradoErro("Atividade não encontrada.");
    }

    const { id, titulo, local, inicio, fim, status, encontros } = atividade.dados;
    const naEspera = inscricao.status === "ESPERA";

    return {
      codigo: inscricao.codigo,
      nome: inscricao.nome,
      status: inscricao.status,
      posicaoNaEspera: naEspera ? await this.inscricoes.posicaoNaEspera(inscricao) : null,
      podeCancelar:
        inscricao.status !== "CANCELADA" &&
        status === "PUBLICADA" &&
        !atividade.terminou(this.agora()),
      atividade: { id, titulo, local, inicio, fim, status, encontros },
    };
  }

  private async comPresencas(inscricoes: Inscricao[]): Promise<InscricaoSaida[]> {
    const presencas = await this.presencas.contarPorInscricao(inscricoes.map(({ id }) => id));
    return inscricoes.map((inscricao) => semCodigo(inscricao, presencas.get(inscricao.id) ?? 0));
  }
}

// o código só sai nas respostas públicas, para quem já o tem
function semCodigo(inscricao: Inscricao, presencas: number): InscricaoSaida {
  return {
    id: inscricao.id,
    atividadeId: inscricao.atividadeId,
    nome: inscricao.nome,
    telefone: inscricao.telefone,
    status: inscricao.status,
    origem: inscricao.origem,
    criadaEm: inscricao.criadaEm,
    promovidaEm: inscricao.promovidaEm,
    presencas,
  };
}
