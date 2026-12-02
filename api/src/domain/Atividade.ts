import {
  AtividadeCanceladaErro,
  AtividadeEncerradaErro,
  InscricoesEncerradasErro,
  NaoEncontradoErro,
  RegraDeNegocioErro,
} from "./erros";
import type {
  Categoria,
  Encontro,
  OrigemInscricao,
  StatusAtividade,
  StatusInscricao,
  TipoAtividade,
} from "./tipos";

const UMA_HORA = 60 * 60 * 1000;

export type DadosAtividade = {
  id: number;
  titulo: string;
  descricao: string;
  local: string;
  inicio: Date;
  fim: Date;
  status: StatusAtividade;
  categorias: Categoria[];
  encontros: Encontro[];
};

// o que oficina e evento têm em comum fica aqui.
// o que muda de um tipo para o outro são os quatro métodos abstratos
export abstract class Atividade {
  constructor(readonly dados: DadosAtividade) {}

  abstract readonly tipo: TipoAtividade;
  abstract readonly vagas: number | null;

  // até quando o site aceita inscrição
  abstract prazoInscricao(): Date;

  // null quando não há limite de vagas
  abstract vagasLivres(confirmadas: number): number | null;

  abstract statusDaNovaInscricao(confirmadas: number): StatusInscricao;

  abstract concluiu(presencas: number, encontrosRealizados: number): boolean;

  get id(): number {
    return this.dados.id;
  }

  terminou(agora: Date): boolean {
    return agora >= this.dados.fim;
  }

  inscricoesAbertas(agora: Date): boolean {
    return this.dados.status === "PUBLICADA" && agora < this.prazoInscricao();
  }

  // encontro realizado é o que já terminou
  encontrosRealizados(agora: Date): number {
    return this.dados.encontros.filter((encontro) => encontro.fim <= agora).length;
  }

  conferirAtiva(agora: Date): void {
    if (this.dados.status === "CANCELADA") {
      throw new AtividadeCanceladaErro();
    }
    if (this.terminou(agora)) {
      throw new AtividadeEncerradaErro();
    }
  }

  // o site respeita o prazo de cada tipo.
  // a equipe inscreve até o fim, para atender quem chega na porta
  conferirInscricao(origem: OrigemInscricao, agora: Date): void {
    this.conferirAtiva(agora);
    if (origem === "SITE" && agora >= this.prazoInscricao()) {
      throw new InscricoesEncerradasErro();
    }
  }

  conferirPresenca(encontroId: number, agora: Date): void {
    if (this.dados.status === "CANCELADA") {
      throw new AtividadeCanceladaErro();
    }

    const encontro = this.dados.encontros.find((item) => item.id === encontroId);
    if (!encontro) {
      throw new NaoEncontradoErro("Encontro não encontrado.");
    }
    if (agora.getTime() < encontro.inicio.getTime() - UMA_HORA) {
      throw new RegraDeNegocioErro(
        "A presença só pode ser marcada a partir de uma hora antes do início do encontro.",
      );
    }
  }
}

// turma com vagas contadas e lista de espera
export class Oficina extends Atividade {
  // parte dos encontros realizados em que a pessoa precisa estar para concluir
  static readonly FREQUENCIA_MINIMA = 0.75;

  readonly tipo = "OFICINA";

  constructor(
    dados: DadosAtividade,
    readonly vagas: number,
  ) {
    super(dados);
  }

  // depois que a oficina começa, só a equipe encaixa alguém
  prazoInscricao(): Date {
    return this.dados.inicio;
  }

  vagasLivres(confirmadas: number): number {
    return Math.max(this.vagas - confirmadas, 0);
  }

  statusDaNovaInscricao(confirmadas: number): StatusInscricao {
    return confirmadas < this.vagas ? "CONFIRMADA" : "ESPERA";
  }

  concluiu(presencas: number, encontrosRealizados: number): boolean {
    if (encontrosRealizados === 0) return false;
    return presencas / encontrosRealizados >= Oficina.FREQUENCIA_MINIMA;
  }
}

// entrada livre: a inscrição serve para a organização saber quantas pessoas esperar
export class Evento extends Atividade {
  readonly tipo = "EVENTO";
  readonly vagas = null;

  // dá para se inscrever enquanto o evento acontece
  prazoInscricao(): Date {
    return this.dados.fim;
  }

  vagasLivres(): null {
    return null;
  }

  statusDaNovaInscricao(): StatusInscricao {
    return "CONFIRMADA";
  }

  concluiu(presencas: number): boolean {
    return presencas > 0;
  }
}

// único lugar que olha o tipo: transforma o registro guardado na classe certa
export function montarAtividade(
  tipo: TipoAtividade,
  dados: DadosAtividade,
  vagas: number | null,
): Atividade {
  return tipo === "OFICINA" ? new Oficina(dados, vagas ?? 0) : new Evento(dados);
}

// a atividade vai do início do primeiro encontro ao fim do último
export function periodoDosEncontros(encontros: { inicio: Date; fim: Date }[]): {
  inicio: Date;
  fim: Date;
} {
  const inicios = encontros.map((encontro) => encontro.inicio.getTime());
  const fins = encontros.map((encontro) => encontro.fim.getTime());
  return { inicio: new Date(Math.min(...inicios)), fim: new Date(Math.max(...fins)) };
}
