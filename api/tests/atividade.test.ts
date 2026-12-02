import { describe, expect, it } from "vitest";
import {
  type DadosAtividade,
  Evento,
  Oficina,
  montarAtividade,
  periodoDosEncontros,
} from "../src/domain/Atividade";
import {
  AtividadeCanceladaErro,
  AtividadeEncerradaErro,
  InscricoesEncerradasErro,
  NaoEncontradoErro,
  RegraDeNegocioErro,
} from "../src/domain/erros";
import { AGORA, daqui } from "./fakes/fabrica";

// atividade publicada com dois encontros de duas horas: amanhã e daqui a uma semana
function dados(mudancas: Partial<DadosAtividade> = {}): DadosAtividade {
  return {
    id: 1,
    titulo: "Atividade de teste",
    descricao: "",
    local: "Sala 1",
    inicio: daqui(24),
    fim: daqui(24 * 8 + 2),
    status: "PUBLICADA",
    categorias: [],
    encontros: [
      { id: 1, inicio: daqui(24), fim: daqui(26) },
      { id: 2, inicio: daqui(24 * 8), fim: daqui(24 * 8 + 2) },
    ],
    ...mudancas,
  };
}

describe("Oficina e Evento", () => {
  it("oficina confirma enquanto há vaga e manda para a espera quando lota", () => {
    const oficina = new Oficina(dados(), 2);

    expect(oficina.statusDaNovaInscricao(1)).toBe("CONFIRMADA");
    expect(oficina.statusDaNovaInscricao(2)).toBe("ESPERA");
    expect(oficina.vagasLivres(1)).toBe(1);
    expect(oficina.vagasLivres(5)).toBe(0);
  });

  it("evento confirma sempre e não tem vagas para contar", () => {
    const evento = new Evento(dados());

    expect(evento.statusDaNovaInscricao()).toBe("CONFIRMADA");
    expect(evento.vagasLivres()).toBeNull();
    expect(evento.vagas).toBeNull();
  });

  it("oficina fecha a inscrição pelo site no início e a equipe inscreve até o fim", () => {
    const oficina = new Oficina(dados(), 2);
    const depoisDoInicio = daqui(25);

    expect(oficina.inscricoesAbertas(AGORA)).toBe(true);
    expect(oficina.inscricoesAbertas(depoisDoInicio)).toBe(false);
    expect(() => oficina.conferirInscricao("SITE", depoisDoInicio)).toThrow(
      InscricoesEncerradasErro,
    );
    expect(() => oficina.conferirInscricao("EQUIPE", depoisDoInicio)).not.toThrow();
  });

  it("evento aceita inscrição pelo site até o fim", () => {
    const evento = new Evento(dados());
    const duranteOUltimoEncontro = daqui(24 * 8 + 1);

    expect(() => evento.conferirInscricao("SITE", duranteOUltimoEncontro)).not.toThrow();
    expect(evento.inscricoesAbertas(duranteOUltimoEncontro)).toBe(true);
  });

  it("recusa inscrição em atividade cancelada e em atividade que já aconteceu", () => {
    const cancelada = new Oficina(dados({ status: "CANCELADA" }), 2);
    const encerrada = new Evento(dados());

    expect(() => cancelada.conferirInscricao("EQUIPE", AGORA)).toThrow(AtividadeCanceladaErro);
    expect(() => encerrada.conferirInscricao("EQUIPE", daqui(24 * 9))).toThrow(
      AtividadeEncerradaErro,
    );
  });

  it("a presença abre uma hora antes do início do encontro", () => {
    const oficina = new Oficina(dados(), 2);

    expect(() => oficina.conferirPresenca(1, daqui(22))).toThrow(RegraDeNegocioErro);
    expect(() => oficina.conferirPresenca(1, daqui(23))).not.toThrow();
    // o segundo encontro ainda está longe
    expect(() => oficina.conferirPresenca(2, daqui(23))).toThrow(RegraDeNegocioErro);
    // depois do encontro a lista continua aberta para correção
    expect(() => oficina.conferirPresenca(1, daqui(24 * 30))).not.toThrow();
  });

  it("recusa presença em encontro que não é da atividade", () => {
    const oficina = new Oficina(dados(), 2);

    expect(() => oficina.conferirPresenca(99, daqui(24))).toThrow(NaoEncontradoErro);
  });

  it("conta como realizado só o encontro que já terminou", () => {
    const oficina = new Oficina(dados(), 2);

    expect(oficina.encontrosRealizados(daqui(25))).toBe(0);
    expect(oficina.encontrosRealizados(daqui(26))).toBe(1);
    expect(oficina.encontrosRealizados(daqui(24 * 9))).toBe(2);
  });

  it("na oficina conclui quem esteve em pelo menos 75% dos encontros realizados", () => {
    const oficina = new Oficina(dados(), 2);

    expect(oficina.concluiu(3, 4)).toBe(true);
    expect(oficina.concluiu(2, 4)).toBe(false);
    expect(oficina.concluiu(0, 0)).toBe(false);
  });

  it("no evento conclui quem teve a presença marcada", () => {
    const evento = new Evento(dados());

    expect(evento.concluiu(1)).toBe(true);
    expect(evento.concluiu(0)).toBe(false);
  });

  it("monta a classe certa a partir do tipo guardado", () => {
    expect(montarAtividade("OFICINA", dados(), 12)).toBeInstanceOf(Oficina);
    expect(montarAtividade("EVENTO", dados(), null)).toBeInstanceOf(Evento);
  });

  it("o período da atividade vai do início do primeiro encontro ao fim do último", () => {
    const periodo = periodoDosEncontros([
      { inicio: daqui(48), fim: daqui(50) },
      { inicio: daqui(24), fim: daqui(26) },
    ]);

    expect(periodo).toEqual({ inicio: daqui(24), fim: daqui(50) });
  });
});
