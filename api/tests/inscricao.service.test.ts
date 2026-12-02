import { beforeEach, describe, expect, it } from "vitest";
import {
  AtividadeEncerradaErro,
  InscricaoDuplicadaErro,
  InscricoesEncerradasErro,
  NaoEncontradoErro,
} from "../src/domain/erros";
import type { Repos } from "../src/repositories/interfaces";
import { InscricaoService } from "../src/services/InscricaoService";
import { AGORA, criarEvento, criarOficina, criarRepos, daqui } from "./fakes/fabrica";
import { TransacaoFake } from "./fakes/TransacaoFake";

const ana = { nome: "Ana Souza", telefone: "62900000001" };
const bruno = { nome: "Bruno Lima", telefone: "62900000002" };
const carla = { nome: "Carla Dias", telefone: "62900000003" };
const davi = { nome: "Davi Rocha", telefone: "62900000004" };

describe("InscricaoService", () => {
  let repos: Repos;
  let service: InscricaoService;
  let relogio: Date;

  beforeEach(() => {
    repos = criarRepos();
    relogio = AGORA;
    service = new InscricaoService(
      repos.atividades,
      repos.inscricoes,
      repos.presencas,
      new TransacaoFake(repos),
      () => relogio,
    );
  });

  it("confirma a inscrição quando há vaga", async () => {
    const oficina = await criarOficina(repos);

    const inscricao = await service.inscreverPeloSite(oficina.id, ana);

    expect(inscricao.status).toBe("CONFIRMADA");
    expect(inscricao.posicaoNaEspera).toBeNull();
    expect(inscricao.podeCancelar).toBe(true);
    expect(inscricao.codigo).toMatch(/^[A-HJ-NP-Z2-9]{10}$/);
  });

  it("coloca na lista de espera quando as vagas acabam", async () => {
    const oficina = await criarOficina(repos);
    await service.inscreverPeloSite(oficina.id, ana);
    await service.inscreverPeloSite(oficina.id, bruno);

    const terceira = await service.inscreverPeloSite(oficina.id, carla);

    expect(terceira.status).toBe("ESPERA");
  });

  it("informa a posição na lista de espera", async () => {
    const oficina = await criarOficina(repos);
    await service.inscreverPeloSite(oficina.id, ana);
    await service.inscreverPeloSite(oficina.id, bruno);

    const terceira = await service.inscreverPeloSite(oficina.id, carla);
    const quarta = await service.inscreverPeloSite(oficina.id, davi);

    expect(terceira.posicaoNaEspera).toBe(1);
    expect(quarta.posicaoNaEspera).toBe(2);
  });

  it("recusa inscrição repetida do mesmo nome e telefone", async () => {
    const oficina = await criarOficina(repos);
    await service.inscreverPeloSite(oficina.id, ana);

    await expect(service.inscreverPeloSite(oficina.id, ana)).rejects.toThrow(
      InscricaoDuplicadaErro,
    );
    expect(await repos.inscricoes.contar(oficina.id)).toBe(1);
  });

  it("ignora maiúsculas, acentos e espaços ao comparar o nome", async () => {
    const oficina = await criarOficina(repos);
    await service.inscreverPeloSite(oficina.id, { nome: "João Silva", telefone: "62900000009" });

    await expect(
      service.inscreverPeloSite(oficina.id, { nome: "joao  silva", telefone: "62900000009" }),
    ).rejects.toThrow(InscricaoDuplicadaErro);
  });

  it("aceita outra pessoa com o mesmo telefone", async () => {
    const oficina = await criarOficina(repos);
    await service.inscreverPeloSite(oficina.id, ana);

    const filha = await service.inscreverPeloSite(oficina.id, {
      nome: "Bia Souza",
      telefone: ana.telefone,
    });

    expect(filha.status).toBe("CONFIRMADA");
  });

  it("aceita nova inscrição de quem tinha cancelado", async () => {
    const oficina = await criarOficina(repos);
    const primeira = await service.inscreverPeloSite(oficina.id, ana);
    await service.cancelarPorCodigo(primeira.codigo);

    const segunda = await service.inscreverPeloSite(oficina.id, ana);

    expect(segunda.status).toBe("CONFIRMADA");
    expect(segunda.codigo).not.toBe(primeira.codigo);
  });

  it("responde não encontrada para atividade em rascunho", async () => {
    const rascunho = await criarOficina(repos);
    await repos.atividades.mudarStatus(rascunho.id, "RASCUNHO");

    await expect(service.inscreverPeloSite(rascunho.id, ana)).rejects.toThrow(NaoEncontradoErro);
    await expect(service.inscreverPeloSite(99, ana)).rejects.toThrow(NaoEncontradoErro);
  });

  it("evento confirma todo mundo, sem lista de espera", async () => {
    const evento = await criarEvento(repos);

    const inscricoes = [
      await service.inscreverPeloSite(evento.id, ana),
      await service.inscreverPeloSite(evento.id, bruno),
      await service.inscreverPeloSite(evento.id, carla),
    ];

    expect(inscricoes.map((inscricao) => inscricao.status)).toEqual([
      "CONFIRMADA",
      "CONFIRMADA",
      "CONFIRMADA",
    ]);
  });

  it("depois que a oficina começa, só a equipe inscreve", async () => {
    const oficina = await criarOficina(repos);
    relogio = daqui(25);

    await expect(service.inscreverPeloSite(oficina.id, ana)).rejects.toThrow(
      InscricoesEncerradasErro,
    );

    const pelaEquipe = await service.inscreverPelaEquipe(oficina.id, ana);
    expect(pelaEquipe.origem).toBe("EQUIPE");
    expect(pelaEquipe.status).toBe("CONFIRMADA");
  });

  it("promove a primeira da lista de espera quando uma confirmada cancela", async () => {
    const oficina = await criarOficina(repos);
    const primeira = await service.inscreverPeloSite(oficina.id, ana);
    await service.inscreverPeloSite(oficina.id, bruno);
    const terceira = await service.inscreverPeloSite(oficina.id, carla);
    const quarta = await service.inscreverPeloSite(oficina.id, davi);

    await service.cancelarPorCodigo(primeira.codigo);

    const promovida = await service.buscarPorCodigo(terceira.codigo);
    const aindaNaEspera = await service.buscarPorCodigo(quarta.codigo);
    expect(promovida.status).toBe("CONFIRMADA");
    expect(aindaNaEspera.status).toBe("ESPERA");
    expect(aindaNaEspera.posicaoNaEspera).toBe(1);
  });

  it("devolve à equipe quem foi promovido", async () => {
    const oficina = await criarOficina(repos);
    await service.inscreverPeloSite(oficina.id, ana);
    await service.inscreverPeloSite(oficina.id, bruno);
    await service.inscreverPeloSite(oficina.id, carla);

    const { inscricao, promovidas } = await service.cancelar(1);

    expect(inscricao.status).toBe("CANCELADA");
    expect(promovidas.map((promovida) => promovida.nome)).toEqual(["Carla Dias"]);
    expect(promovidas[0].promovidaEm).toEqual(AGORA);
  });

  it("não promove ninguém quando quem cancela estava na espera", async () => {
    const oficina = await criarOficina(repos);
    await service.inscreverPeloSite(oficina.id, ana);
    await service.inscreverPeloSite(oficina.id, bruno);
    await service.inscreverPeloSite(oficina.id, carla);
    const quarta = await service.inscreverPeloSite(oficina.id, davi);

    await service.cancelarPorCodigo(quarta.codigo);

    expect(await repos.inscricoes.contar(oficina.id, "CONFIRMADA")).toBe(2);
    expect(await repos.inscricoes.contar(oficina.id, "ESPERA")).toBe(1);
  });

  it("cancelar duas vezes não dá erro nem promove duas pessoas", async () => {
    const oficina = await criarOficina(repos);
    const primeira = await service.inscreverPeloSite(oficina.id, ana);
    await service.inscreverPeloSite(oficina.id, bruno);
    await service.inscreverPeloSite(oficina.id, carla);
    await service.inscreverPeloSite(oficina.id, davi);

    await service.cancelarPorCodigo(primeira.codigo);
    const repetido = await service.cancelarPorCodigo(primeira.codigo);

    expect(repetido.status).toBe("CANCELADA");
    expect(await repos.inscricoes.contar(oficina.id, "CONFIRMADA")).toBe(2);
    expect(await repos.inscricoes.contar(oficina.id, "ESPERA")).toBe(1);
  });

  it("recusa cancelamento depois que a atividade terminou", async () => {
    const oficina = await criarOficina(repos);
    const inscricao = await service.inscreverPeloSite(oficina.id, ana);
    relogio = daqui(48);

    await expect(service.cancelarPorCodigo(inscricao.codigo)).rejects.toThrow(
      AtividadeEncerradaErro,
    );
    expect((await service.buscarPorCodigo(inscricao.codigo)).podeCancelar).toBe(false);
  });

  it("ao apagar uma inscrição confirmada, promove a primeira da espera", async () => {
    const oficina = await criarOficina(repos);
    await service.inscreverPeloSite(oficina.id, ana);
    await service.inscreverPeloSite(oficina.id, bruno);
    const terceira = await service.inscreverPeloSite(oficina.id, carla);

    await service.apagar(1);

    expect(await repos.inscricoes.buscarPorId(1)).toBeNull();
    expect((await service.buscarPorCodigo(terceira.codigo)).status).toBe("CONFIRMADA");
  });

  it("a lista da equipe traz as presenças e não traz o código", async () => {
    const oficina = await criarOficina(repos);
    await service.inscreverPeloSite(oficina.id, ana);
    await service.inscreverPelaEquipe(oficina.id, bruno);
    await repos.presencas.marcar(1, oficina.dados.encontros[0].id);

    const lista = await service.listar(oficina.id, { pagina: 1, tamanho: 20 });
    const busca = await service.listar(oficina.id, { busca: "0002", pagina: 1, tamanho: 20 });

    expect(lista.total).toBe(2);
    expect(lista.itens.map((item) => item.presencas)).toEqual([1, 0]);
    expect(lista.itens[0]).not.toHaveProperty("codigo");
    expect(busca.itens.map((item) => item.nome)).toEqual(["Bruno Lima"]);
  });
});
