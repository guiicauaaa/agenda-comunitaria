import type { Atividade } from "../domain/Atividade";
import type { Inscricao } from "../domain/tipos";
import type { Repos } from "../repositories/interfaces";

// promove da lista de espera, na ordem de chegada, enquanto houver vaga livre.
// é uma função e não um método porque dois serviços a usam dentro da própria transação
export async function preencherVagas(
  repos: Repos,
  atividade: Atividade,
  agora: Date,
): Promise<Inscricao[]> {
  const confirmadas = await repos.inscricoes.contar(atividade.id, "CONFIRMADA");
  const livres = atividade.vagasLivres(confirmadas);

  // null é atividade sem limite de vagas, que não tem lista de espera
  if (!livres) return [];

  const promovidas: Inscricao[] = [];
  for (const inscricao of await repos.inscricoes.proximasDaEspera(atividade.id, livres)) {
    promovidas.push(
      await repos.inscricoes.atualizar(inscricao.id, { status: "CONFIRMADA", promovidaEm: agora }),
    );
  }
  return promovidas;
}
