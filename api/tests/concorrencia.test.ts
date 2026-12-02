import "dotenv/config";
import { afterAll, describe, expect, it } from "vitest";
import { criarPrisma } from "../src/prisma";
import { PrismaAtividadeRepository } from "../src/repositories/PrismaAtividadeRepository";
import { PrismaInscricaoRepository } from "../src/repositories/PrismaInscricaoRepository";
import { PrismaPresencaRepository } from "../src/repositories/PrismaPresencaRepository";
import { PrismaTransacao } from "../src/repositories/PrismaTransacao";
import { InscricaoService } from "../src/services/InscricaoService";

// teste de integração: só roda quando existe um banco de teste configurado.
// antes de rodar, aplique as migrations nele (o README mostra o comando)
const url = process.env.DATABASE_URL_TESTE;

describe.skipIf(!url)("disputa de vagas no PostgreSQL", () => {
  const prisma = criarPrisma(url ?? "");
  const atividades = new PrismaAtividadeRepository(prisma);
  const inscricoes = new PrismaInscricaoRepository(prisma);
  const service = new InscricaoService(
    atividades,
    inscricoes,
    new PrismaPresencaRepository(prisma),
    new PrismaTransacao(prisma),
  );
  let atividadeId: number;

  afterAll(async () => {
    await prisma.inscricao.deleteMany({ where: { atividadeId } });
    await prisma.atividade.deleteMany({ where: { id: atividadeId } });
    await prisma.$disconnect();
  });

  it("dez inscrições ao mesmo tempo para três vagas: três confirmadas e sete em espera", async () => {
    const amanha = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const oficina = await atividades.criar({
      tipo: "OFICINA",
      titulo: "Oficina do teste de concorrência",
      descricao: "Criada e apagada pelo teste.",
      local: "Sala de teste",
      vagas: 3,
      categoriaIds: [],
      encontros: [{ inicio: amanha, fim: new Date(amanha.getTime() + 2 * 60 * 60 * 1000) }],
    });
    atividadeId = oficina.id;
    await atividades.mudarStatus(atividadeId, "PUBLICADA");

    const resultados = await Promise.all(
      Array.from({ length: 10 }, (_, numero) =>
        service.inscreverPeloSite(atividadeId, {
          nome: `Pessoa ${numero + 1}`,
          telefone: `629000000${String(numero + 1).padStart(2, "0")}`,
        }),
      ),
    );

    const confirmadas = resultados.filter((inscricao) => inscricao.status === "CONFIRMADA");
    const espera = resultados.filter((inscricao) => inscricao.status === "ESPERA");
    expect(confirmadas).toHaveLength(3);
    expect(espera).toHaveLength(7);
    expect(await inscricoes.contar(atividadeId, "CONFIRMADA")).toBe(3);
    // cada pessoa da espera tem uma posição diferente, de 1 a 7
    expect(espera.map((inscricao) => inscricao.posicaoNaEspera).sort()).toEqual([
      1, 2, 3, 4, 5, 6, 7,
    ]);
  });
});
