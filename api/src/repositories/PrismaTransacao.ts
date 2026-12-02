import type { PrismaClient } from "../generated/prisma/client";
import type { ITransacao, Repos } from "./interfaces";
import { PrismaAtividadeRepository } from "./PrismaAtividadeRepository";
import { PrismaInscricaoRepository } from "./PrismaInscricaoRepository";
import { PrismaPresencaRepository } from "./PrismaPresencaRepository";

// entrega ao serviço repositórios que gravam dentro da mesma transação.
// se a ação lançar um erro, o Prisma desfaz tudo o que ela gravou
export class PrismaTransacao implements ITransacao {
  constructor(private readonly prisma: PrismaClient) {}

  executar<T>(acao: (repos: Repos) => Promise<T>): Promise<T> {
    return this.prisma.$transaction((tx) =>
      acao({
        atividades: new PrismaAtividadeRepository(tx),
        inscricoes: new PrismaInscricaoRepository(tx),
        presencas: new PrismaPresencaRepository(tx),
      }),
    );
  }
}
