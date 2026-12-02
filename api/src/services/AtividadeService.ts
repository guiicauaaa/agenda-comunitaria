import type { Atividade } from "../domain/Atividade";
import { NaoEncontradoErro, RegraDeNegocioErro, VagasInsuficientesErro } from "../domain/erros";
import type {
  AtividadeSaida,
  NovaAtividade,
  NovoEncontro,
  Paginado,
  ResumoInscricoes,
  StatusAtividade,
} from "../domain/tipos";
import type {
  FiltroAtividades,
  IAtividadeRepository,
  ICategoriaRepository,
  IInscricaoRepository,
  ITransacao,
  Repos,
} from "../repositories/interfaces";
import { preencherVagas } from "./preencherVagas";

export type FiltroPublico = {
  busca?: string;
  categoriaId?: number;
  pagina: number;
  tamanho: number;
};

export type FiltroInterno = {
  busca?: string;
  status?: StatusAtividade;
  quando: "proximas" | "passadas" | "todas";
  pagina: number;
  tamanho: number;
};

export class AtividadeService {
  constructor(
    private readonly atividades: IAtividadeRepository,
    private readonly inscricoes: IInscricaoRepository,
    private readonly categorias: ICategoriaRepository,
    private readonly transacao: ITransacao,
    private readonly agora: () => Date = () => new Date(),
  ) {}

  // a agenda mostra só o que está publicado e ainda não terminou
  async listarPublicas(filtro: FiltroPublico): Promise<Paginado<AtividadeSaida>> {
    const pagina = await this.atividades.listar({
      ...filtro,
      status: "PUBLICADA",
      terminaDepoisDe: this.agora(),
      ordem: "asc",
    });
    return this.paginaDeSaida(pagina);
  }

  async buscarPublica(id: number): Promise<AtividadeSaida> {
    const atividade = await this.atividades.buscarPorId(id);
    if (!atividade || atividade.dados.status === "RASCUNHO") {
      throw new NaoEncontradoErro("Atividade não encontrada.");
    }
    return this.saida(atividade);
  }

  async listar({ quando, ...filtro }: FiltroInterno): Promise<Paginado<AtividadeSaida>> {
    const pagina = await this.atividades.listar({ ...filtro, ...this.recorte(quando) });
    return this.paginaDeSaida(pagina);
  }

  async buscar(id: number): Promise<AtividadeSaida> {
    return this.saida(await this.exigir(id));
  }

  async criar(dados: NovaAtividade): Promise<AtividadeSaida> {
    await this.conferirCategorias(dados.categoriaIds);
    return this.saida(await this.atividades.criar(dados));
  }

  async atualizar(id: number, dados: NovaAtividade): Promise<AtividadeSaida> {
    await this.conferirCategorias(dados.categoriaIds);

    const salva = await this.transacao.executar(async (repos) => {
      const atividade = await repos.atividades.travar(id);
      if (!atividade) {
        throw new NaoEncontradoErro("Atividade não encontrada.");
      }
      if (atividade.dados.status === "CANCELADA") {
        throw new RegraDeNegocioErro("Atividade cancelada não pode ser alterada.");
      }
      if (dados.tipo !== atividade.tipo) {
        throw new RegraDeNegocioErro("O tipo da atividade não muda depois de criada.");
      }

      const confirmadas = await repos.inscricoes.contar(id, "CONFIRMADA");
      if (dados.vagas !== null && dados.vagas < confirmadas) {
        throw new VagasInsuficientesErro(confirmadas);
      }
      await conferirEncontros(repos, atividade, dados.encontros);

      const atualizada = await repos.atividades.atualizar(id, dados);

      // se as vagas aumentaram, a lista de espera anda na mesma transação
      const agora = this.agora();
      if (!atualizada.terminou(agora)) {
        await preencherVagas(repos, atualizada, agora);
      }
      return atualizada;
    });

    return this.saida(salva);
  }

  async publicar(id: number): Promise<AtividadeSaida> {
    const atividade = await this.exigir(id);
    if (atividade.dados.status !== "RASCUNHO") {
      throw new RegraDeNegocioErro("Só um rascunho pode ser publicado.");
    }
    if (atividade.terminou(this.agora())) {
      throw new RegraDeNegocioErro("Não dá para publicar uma atividade que já terminou.");
    }
    return this.saida(await this.atividades.mudarStatus(id, "PUBLICADA"));
  }

  // as inscrições ficam como estavam, para a equipe avisar as pessoas
  async cancelar(id: number): Promise<AtividadeSaida> {
    const atividade = await this.exigir(id);
    if (atividade.dados.status !== "PUBLICADA") {
      throw new RegraDeNegocioErro("Só uma atividade publicada pode ser cancelada.");
    }
    return this.saida(await this.atividades.mudarStatus(id, "CANCELADA"));
  }

  async excluir(id: number): Promise<void> {
    await this.exigir(id);
    if ((await this.inscricoes.contar(id)) > 0) {
      throw new RegraDeNegocioErro(
        "Esta atividade tem inscrições. Cancele a atividade em vez de excluir.",
      );
    }
    await this.atividades.excluir(id);
  }

  private async exigir(id: number): Promise<Atividade> {
    const atividade = await this.atividades.buscarPorId(id);
    if (!atividade) {
      throw new NaoEncontradoErro("Atividade não encontrada.");
    }
    return atividade;
  }

  private async conferirCategorias(ids: number[]): Promise<void> {
    const encontradas = await this.categorias.buscarPorIds(ids);
    if (encontradas.length !== ids.length) {
      throw new NaoEncontradoErro("Categoria não encontrada.");
    }
  }

  private recorte(
    quando: FiltroInterno["quando"],
  ): Pick<FiltroAtividades, "ordem"> & Partial<FiltroAtividades> {
    if (quando === "proximas") return { terminaDepoisDe: this.agora(), ordem: "asc" };
    if (quando === "passadas") return { terminaAte: this.agora(), ordem: "desc" };
    return { ordem: "desc" };
  }

  private async saida(atividade: Atividade): Promise<AtividadeSaida> {
    const [resumo] = await this.inscricoes.resumir([atividade.id]);
    return montarSaida(atividade, resumo, this.agora());
  }

  // uma consulta de resumo para a página inteira, e não uma por atividade
  private async paginaDeSaida(pagina: Paginado<Atividade>): Promise<Paginado<AtividadeSaida>> {
    const resumos = await this.inscricoes.resumir(pagina.itens.map(({ id }) => id));
    const agora = this.agora();
    return {
      ...pagina,
      itens: pagina.itens.map((atividade, posicao) =>
        montarSaida(atividade, resumos[posicao], agora),
      ),
    };
  }
}

function montarSaida(atividade: Atividade, resumo: ResumoInscricoes, agora: Date): AtividadeSaida {
  return {
    ...atividade.dados,
    tipo: atividade.tipo,
    vagas: atividade.vagas,
    confirmadas: resumo.confirmadas,
    espera: resumo.espera,
    vagasLivres: atividade.vagasLivres(resumo.confirmadas),
    encontrosRealizados: atividade.encontrosRealizados(agora),
    inscricoesAbertas: atividade.inscricoesAbertas(agora),
    terminou: atividade.terminou(agora),
  };
}

// o encontro enviado com id precisa ser da atividade,
// e encontro que já teve chamada não pode sumir da lista
async function conferirEncontros(
  repos: Repos,
  atividade: Atividade,
  enviados: NovoEncontro[],
): Promise<void> {
  const atuais = atividade.dados.encontros.map(({ id }) => id);
  const mantidos = enviados.flatMap(({ id }) => (id === undefined ? [] : [id]));

  if (mantidos.some((id) => !atuais.includes(id))) {
    throw new NaoEncontradoErro("Encontro não encontrado.");
  }

  const removidos = atuais.filter((id) => !mantidos.includes(id));
  if (removidos.length > 0 && (await repos.presencas.existeNosEncontros(removidos))) {
    throw new RegraDeNegocioErro(
      "Este encontro já tem presença registrada e não pode ser removido.",
    );
  }
}
