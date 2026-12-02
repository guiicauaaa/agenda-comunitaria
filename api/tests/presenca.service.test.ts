import { beforeEach, describe, expect, it } from "vitest";
import { NaoEncontradoErro } from "../src/domain/erros";
import type { Repos } from "../src/repositories/interfaces";
import { InscricaoService } from "../src/services/InscricaoService";
import { PresencaService } from "../src/services/PresencaService";
import { AGORA, criarOficina, criarRepos, daqui } from "./fakes/fabrica";
import { TransacaoFake } from "./fakes/TransacaoFake";

describe("PresencaService", () => {
  let repos: Repos;
  let service: PresencaService;
  let inscricoes: InscricaoService;
  let relogio: Date;
  let atividadeId: number;
  let encontroId: number;

  beforeEach(async () => {
    repos = criarRepos();
    relogio = AGORA;
    service = new PresencaService(
      repos.atividades,
      repos.inscricoes,
      repos.presencas,
      () => relogio,
    );
    inscricoes = new InscricaoService(
      repos.atividades,
      repos.inscricoes,
      repos.presencas,
      new TransacaoFake(repos),
      () => relogio,
    );

    // oficina de 2 vagas com três inscritos: Bruno e Ana confirmados, Carla na espera
    const oficina = await criarOficina(repos);
    atividadeId = oficina.id;
    encontroId = oficina.dados.encontros[0].id;
    await inscricoes.inscreverPeloSite(atividadeId, {
      nome: "Bruno Lima",
      telefone: "62900000002",
    });
    await inscricoes.inscreverPeloSite(atividadeId, { nome: "Ana Souza", telefone: "62900000001" });
    await inscricoes.inscreverPeloSite(atividadeId, {
      nome: "Carla Dias",
      telefone: "62900000003",
    });

    // meia hora antes do encontro: a chamada já está aberta
    relogio = daqui(23.5);
  });

  it("a chamada lista só as pessoas confirmadas, em ordem de nome", async () => {
    const chamada = await service.chamada(atividadeId, encontroId);

    expect(chamada.encontro.id).toBe(encontroId);
    expect(chamada.pessoas).toEqual([
      { inscricaoId: 2, nome: "Ana Souza", presente: false },
      { inscricaoId: 1, nome: "Bruno Lima", presente: false },
    ]);
  });

  it("marca e desmarca a presença de uma inscrição confirmada", async () => {
    await service.marcar(2, encontroId, true);
    await service.marcar(2, encontroId, true);
    const marcada = await service.chamada(atividadeId, encontroId);

    await service.marcar(2, encontroId, false);
    const desmarcada = await service.chamada(atividadeId, encontroId);

    expect(marcada.pessoas[0].presente).toBe(true);
    expect(desmarcada.pessoas[0].presente).toBe(false);
  });

  it("recusa presença de quem está na lista de espera", async () => {
    await expect(service.marcar(3, encontroId, true)).rejects.toThrow(
      "Só inscrição confirmada pode ter presença.",
    );
  });

  it("recusa presença antes de uma hora do início do encontro", async () => {
    relogio = daqui(20);

    await expect(service.marcar(1, encontroId, true)).rejects.toThrow(
      "A presença só pode ser marcada a partir de uma hora antes do início do encontro.",
    );
  });

  it("responde não encontrado para encontro de outra atividade", async () => {
    await expect(service.chamada(atividadeId, 99)).rejects.toThrow("Encontro não encontrado.");
    await expect(service.marcar(1, 99, true)).rejects.toThrow(NaoEncontradoErro);
  });
});
