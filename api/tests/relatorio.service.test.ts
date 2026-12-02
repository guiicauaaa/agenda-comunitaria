import { beforeEach, describe, expect, it } from "vitest";
import type { Repos } from "../src/repositories/interfaces";
import { InscricaoService } from "../src/services/InscricaoService";
import { RelatorioService } from "../src/services/RelatorioService";
import { AGORA, criarEvento, criarOficina, criarRepos, daqui } from "./fakes/fabrica";
import { TransacaoFake } from "./fakes/TransacaoFake";

describe("RelatorioService", () => {
  let repos: Repos;
  let service: RelatorioService;
  let inscricoes: InscricaoService;
  let relogio: Date;

  beforeEach(() => {
    repos = criarRepos();
    relogio = AGORA;
    service = new RelatorioService(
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
  });

  const pessoa = (numero: number) => ({
    nome: `Pessoa ${numero}`,
    telefone: `629000000${String(numero).padStart(2, "0")}`,
  });

  it("soma as inscrições por situação de cada atividade do período", async () => {
    const oficina = await criarOficina(repos, { vagas: 2 });
    const primeira = await inscricoes.inscreverPeloSite(oficina.id, pessoa(1));
    await inscricoes.inscreverPeloSite(oficina.id, pessoa(2));
    await inscricoes.inscreverPeloSite(oficina.id, pessoa(3));
    await inscricoes.inscreverPeloSite(oficina.id, pessoa(4));
    await inscricoes.cancelarPorCodigo(primeira.codigo);

    const relatorio = await service.participacao(daqui(0), daqui(24 * 30));

    expect(relatorio.atividades).toHaveLength(1);
    expect(relatorio.atividades[0]).toMatchObject({
      titulo: "Oficina de violão",
      vagas: 2,
      confirmadas: 2,
      espera: 1,
      canceladas: 1,
      encontros: 1,
      encontrosRealizados: 0,
      mediaPresentes: null,
    });
    expect(relatorio.totais.inscricoes).toBe(4);
  });

  it("separa as inscrições do site das feitas pela equipe", async () => {
    const evento = await criarEvento(repos);
    await inscricoes.inscreverPeloSite(evento.id, pessoa(1));
    await inscricoes.inscreverPeloSite(evento.id, pessoa(2));
    await inscricoes.inscreverPelaEquipe(evento.id, pessoa(3));

    const { totais } = await service.participacao(daqui(0), daqui(24 * 30));

    expect(totais).toMatchObject({ atividades: 1, peloSite: 2, pelaEquipe: 1, confirmadas: 3 });
  });

  it("conta os concluintes pela regra de cada tipo de atividade", async () => {
    // oficina com quatro encontros de duas horas, um por dia
    const oficina = await criarOficina(repos, {
      vagas: 5,
      encontros: [1, 2, 3, 4].map((dia) => ({ inicio: daqui(24 * dia), fim: daqui(24 * dia + 2) })),
    });
    const evento = await criarEvento(repos);
    const encontros = oficina.dados.encontros.map(({ id }) => id);
    const encontroDoEvento = evento.dados.encontros[0].id;

    await inscricoes.inscreverPeloSite(oficina.id, pessoa(1));
    await inscricoes.inscreverPeloSite(oficina.id, pessoa(2));
    await inscricoes.inscreverPeloSite(evento.id, pessoa(3));
    await inscricoes.inscreverPeloSite(evento.id, pessoa(4));

    // a pessoa 1 vai a três dos quatro encontros, a pessoa 2 a dois
    for (const encontroId of encontros.slice(0, 3)) await repos.presencas.marcar(1, encontroId);
    for (const encontroId of encontros.slice(0, 2)) await repos.presencas.marcar(2, encontroId);
    // no evento só a pessoa 3 aparece
    await repos.presencas.marcar(3, encontroDoEvento);

    relogio = daqui(24 * 10);
    const relatorio = await service.participacao(daqui(0), daqui(24 * 30));
    const linhaDaOficina = relatorio.atividades.find((linha) => linha.tipo === "OFICINA");
    const linhaDoEvento = relatorio.atividades.find((linha) => linha.tipo === "EVENTO");

    expect(linhaDaOficina).toMatchObject({
      encontrosRealizados: 4,
      presencas: 5,
      mediaPresentes: 1.3,
      concluintes: 1,
    });
    expect(linhaDoEvento).toMatchObject({ encontrosRealizados: 1, presencas: 1, concluintes: 1 });
    expect(relatorio.totais.concluintes).toBe(2);
  });

  it("inclui a oficina que começou antes do período e ainda tem encontro nele", async () => {
    await criarOficina(repos, {
      titulo: "Oficina em andamento",
      encontros: [
        { inicio: daqui(-24 * 10), fim: daqui(-24 * 10 + 2) },
        { inicio: daqui(24 * 5), fim: daqui(24 * 5 + 2) },
      ],
    });

    const relatorio = await service.participacao(daqui(0), daqui(24 * 30));

    expect(relatorio.atividades.map((linha) => linha.titulo)).toEqual(["Oficina em andamento"]);
    expect(relatorio.atividades[0].encontrosRealizados).toBe(1);
  });

  it("deixa de fora rascunho e atividade que começa fora do período", async () => {
    const rascunho = await criarOficina(repos, { titulo: "Rascunho" });
    await repos.atividades.mudarStatus(rascunho.id, "RASCUNHO");
    await criarEvento(repos, {
      titulo: "Mês que vem",
      encontros: [{ inicio: daqui(24 * 40), fim: daqui(24 * 40 + 2) }],
    });

    const relatorio = await service.participacao(daqui(0), daqui(24 * 30));

    expect(relatorio.atividades).toEqual([]);
    expect(relatorio.totais).toEqual({
      atividades: 0,
      inscricoes: 0,
      peloSite: 0,
      pelaEquipe: 0,
      confirmadas: 0,
      concluintes: 0,
    });
  });
});
