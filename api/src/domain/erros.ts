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
