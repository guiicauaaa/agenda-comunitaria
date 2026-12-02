import type { LinhaRelatorio, RelatorioParticipacao } from "../domain/tipos";
import type {
  IAtividadeRepository,
  IInscricaoRepository,
  IPresencaRepository,
} from "../repositories/interfaces";

export class RelatorioService {
  constructor(
    private readonly atividades: IAtividadeRepository,
    private readonly inscricoes: IInscricaoRepository,
    private readonly presencas: IPresencaRepository,
    private readonly agora: () => Date = () => new Date(),
  ) {}

  // participação nas atividades que acontecem no período. rascunho não entra
  async participacao(de: Date, ate: Date): Promise<RelatorioParticipacao> {
    const atividades = await this.atividades.listarDoPeriodo(de, ate);
    const ids = atividades.map(({ id }) => id);

    const resumos = await this.inscricoes.resumir(ids);
    const confirmadas = await this.inscricoes.listarConfirmadas(ids);
    const presencas = await this.presencas.contarPorInscricao(confirmadas.map(({ id }) => id));
    const agora = this.agora();

    const linhas: LinhaRelatorio[] = atividades.map((atividade, posicao) => {
      const resumo = resumos[posicao];
      const realizados = atividade.encontrosRealizados(agora);

      // quantas presenças tem cada pessoa confirmada desta atividade
      const presencasDeCada = confirmadas
        .filter((inscricao) => inscricao.atividadeId === atividade.id)
        .map((inscricao) => presencas.get(inscricao.id) ?? 0);
      const total = presencasDeCada.reduce((soma, quantidade) => soma + quantidade, 0);

      return {
        atividadeId: atividade.id,
        titulo: atividade.dados.titulo,
        tipo: atividade.tipo,
        inicio: atividade.dados.inicio,
        status: atividade.dados.status,
        vagas: atividade.vagas,
        confirmadas: resumo.confirmadas,
        espera: resumo.espera,
        canceladas: resumo.canceladas,
        encontros: atividade.dados.encontros.length,
        encontrosRealizados: realizados,
        presencas: total,
        mediaPresentes: realizados > 0 ? Math.round((total / realizados) * 10) / 10 : null,
        // cada tipo de atividade tem a sua regra de conclusão
        concluintes: presencasDeCada.filter((quantidade) =>
          atividade.concluiu(quantidade, realizados),
        ).length,
      };
    });

    const somar = (valores: number[]) => valores.reduce((soma, valor) => soma + valor, 0);

    return {
      atividades: linhas,
      totais: {
        atividades: linhas.length,
        inscricoes: somar(resumos.map((r) => r.confirmadas + r.espera + r.canceladas)),
        peloSite: somar(resumos.map((r) => r.peloSite)),
        pelaEquipe: somar(resumos.map((r) => r.pelaEquipe)),
        confirmadas: somar(resumos.map((r) => r.confirmadas)),
        concluintes: somar(linhas.map((linha) => linha.concluintes)),
      },
    };
  }
}
