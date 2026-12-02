import type { ITransacao, Repos } from "../../src/repositories/interfaces";

// nos testes a "transação" só entrega os mesmos repositórios em memória
export class TransacaoFake implements ITransacao {
  constructor(private readonly repos: Repos) {}

  executar<T>(acao: (repos: Repos) => Promise<T>): Promise<T> {
    return acao(this.repos);
  }
}
