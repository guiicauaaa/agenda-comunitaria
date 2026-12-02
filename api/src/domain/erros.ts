// todo erro de regra de negócio herda daqui.
// o middleware tratarErros responde com o status que cada classe define
export abstract class ErroDeDominio extends Error {
  abstract readonly status: number;
}

export class NaoEncontradoErro extends ErroDeDominio {
  readonly status = 404;
}

export class NaoAutenticadoErro extends ErroDeDominio {
  readonly status = 401;
}

export class SemPermissaoErro extends ErroDeDominio {
  readonly status = 403;
}

export class RegraDeNegocioErro extends ErroDeDominio {
  readonly status = 409;
}

export class InscricaoDuplicadaErro extends RegraDeNegocioErro {
  constructor() {
    super("Este nome já está inscrito nesta atividade com este telefone.");
  }
}

export class InscricoesEncerradasErro extends RegraDeNegocioErro {
  constructor() {
    super("As inscrições pelo site estão encerradas. Procure a organização.");
  }
}

export class AtividadeEncerradaErro extends RegraDeNegocioErro {
  constructor() {
    super("Esta atividade já aconteceu.");
  }
}

export class AtividadeCanceladaErro extends RegraDeNegocioErro {
  constructor() {
    super("Esta atividade foi cancelada.");
  }
}

export class VagasInsuficientesErro extends RegraDeNegocioErro {
  constructor(readonly confirmadas: number) {
    super(
      confirmadas === 1
        ? "Há 1 inscrição confirmada. Cancele inscrições antes de reduzir as vagas."
        : `Há ${confirmadas} inscrições confirmadas. Cancele inscrições antes de reduzir as vagas.`,
    );
  }
}
