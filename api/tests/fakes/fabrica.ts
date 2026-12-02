import type { Atividade } from "../../src/domain/Atividade";
import type { NovaAtividade } from "../../src/domain/tipos";
import type { Repos } from "../../src/repositories/interfaces";
import { AtividadeRepositoryFake } from "./AtividadeRepositoryFake";
import { InscricaoRepositoryFake } from "./InscricaoRepositoryFake";
import { PresencaRepositoryFake } from "./PresencaRepositoryFake";

const HORA = 60 * 60 * 1000;

// o relógio dos testes fica parado em 10/12/2026, ao meio-dia de Brasília
export const AGORA = new Date("2026-12-10T15:00:00.000Z");
export const agora = () => AGORA;

// instante a tantas horas do relógio dos testes. número negativo é passado
export function daqui(horas: number): Date {
  return new Date(AGORA.getTime() + horas * HORA);
}

export function criarRepos(): Repos {
  return {
    atividades: new AtividadeRepositoryFake(),
    inscricoes: new InscricaoRepositoryFake(),
    presencas: new PresencaRepositoryFake(),
  };
}

// oficina publicada de 2 vagas, com um encontro de duas horas que começa amanhã
export async function criarOficina(
  repos: Repos,
  mudancas: Partial<NovaAtividade> = {},
): Promise<Atividade> {
  const oficina = await repos.atividades.criar({
    tipo: "OFICINA",
    titulo: "Oficina de violão",
    descricao: "Aulas para quem nunca tocou.",
    local: "Sala 1",
    vagas: 2,
    categoriaIds: [],
    encontros: [{ inicio: daqui(24), fim: daqui(26) }],
    ...mudancas,
  });
  return repos.atividades.mudarStatus(oficina.id, "PUBLICADA");
}

// evento publicado, de entrada livre, que começa amanhã e dura três horas
export async function criarEvento(
  repos: Repos,
  mudancas: Partial<NovaAtividade> = {},
): Promise<Atividade> {
  const evento = await repos.atividades.criar({
    tipo: "EVENTO",
    titulo: "Sarau da comunidade",
    descricao: "Música e poesia no pátio.",
    local: "Pátio",
    vagas: null,
    categoriaIds: [],
    encontros: [{ inicio: daqui(24), fim: daqui(27) }],
    ...mudancas,
  });
  return repos.atividades.mudarStatus(evento.id, "PUBLICADA");
}
