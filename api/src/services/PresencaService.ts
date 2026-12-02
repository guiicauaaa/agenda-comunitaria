import { NaoEncontradoErro, RegraDeNegocioErro } from "../domain/erros";
import type { Chamada } from "../domain/tipos";
import type {
  IAtividadeRepository,
  IInscricaoRepository,
  IPresencaRepository,
} from "../repositories/interfaces";

export type PresencaMarcada = { inscricaoId: number; encontroId: number; presente: boolean };

export class PresencaService {
  constructor(
    private readonly atividades: IAtividadeRepository,
    private readonly inscricoes: IInscricaoRepository,
    private readonly presencas: IPresencaRepository,
    private readonly agora: () => Date = () => new Date(),
  ) {}

  // lista de chamada de um encontro: as pessoas confirmadas, em ordem de nome
  async chamada(atividadeId: number, encontroId: number): Promise<Chamada> {
    const atividade = await this.atividades.buscarPorId(atividadeId);
    if (!atividade) {
      throw new NaoEncontradoErro("Atividade não encontrada.");
    }
    const encontro = atividade.dados.encontros.find((item) => item.id === encontroId);
    if (!encontro) {
      throw new NaoEncontradoErro("Encontro não encontrado.");
    }

    const confirmadas = await this.inscricoes.listarConfirmadas([atividadeId]);
    const presentes = new Set(await this.presencas.listarDoEncontro(encontroId));

    return {
      encontro,
      pessoas: confirmadas.map(({ id, nome }) => ({
        inscricaoId: id,
        nome,
        presente: presentes.has(id),
      })),
    };
  }

  async marcar(
    inscricaoId: number,
    encontroId: number,
    presente: boolean,
  ): Promise<PresencaMarcada> {
    const inscricao = await this.inscricoes.buscarPorId(inscricaoId);
    if (!inscricao) {
      throw new NaoEncontradoErro("Inscrição não encontrada.");
    }
    if (inscricao.status !== "CONFIRMADA") {
      throw new RegraDeNegocioErro("Só inscrição confirmada pode ter presença.");
    }

    const atividade = await this.atividades.buscarPorId(inscricao.atividadeId);
    if (!atividade) {
      throw new NaoEncontradoErro("Atividade não encontrada.");
    }
    atividade.conferirPresenca(encontroId, this.agora());

    if (presente) {
      await this.presencas.marcar(inscricaoId, encontroId);
    } else {
      await this.presencas.desmarcar(inscricaoId, encontroId);
    }
    return { inscricaoId, encontroId, presente };
  }
}
