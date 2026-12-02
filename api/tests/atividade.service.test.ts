import { beforeEach, describe, expect, it } from "vitest";
import { NaoEncontradoErro, RegraDeNegocioErro, VagasInsuficientesErro } from "../src/domain/erros";
import type { AtividadeSaida, NovaAtividade } from "../src/domain/tipos";
import type { Repos } from "../src/repositories/interfaces";
import { AtividadeService } from "../src/services/AtividadeService";
import { InscricaoService } from "../src/services/InscricaoService";
import { CategoriaRepositoryFake } from "./fakes/CategoriaRepositoryFake";
import { AGORA, criarEvento, criarOficina, criarRepos, daqui } from "./fakes/fabrica";
import { TransacaoFake } from "./fakes/TransacaoFake";

const oficinaNova: NovaAtividade = {
  tipo: "OFICINA",
  titulo: "Oficina de crochê",
  descricao: "Pontos básicos.",
  local: "Sala 2",
  vagas: 6,
  categoriaIds: [],
  encontros: [{ inicio: daqui(48), fim: daqui(50) }],
};

// o que o formulário de edição envia: os mesmos dados, com o id de cada encontro
function edicao(atividade: AtividadeSaida, mudancas: Partial<NovaAtividade> = {}): NovaAtividade {
  return {
    tipo: atividade.tipo,
    titulo: atividade.titulo,
    descricao: atividade.descricao,
    local: atividade.local,
    vagas: atividade.vagas,
    categoriaIds: atividade.categorias.map(({ id }) => id),
    encontros: atividade.encontros,
    ...mudancas,
  };
}

describe("AtividadeService", () => {
  let repos: Repos;
  let categorias: CategoriaRepositoryFake;
  let service: AtividadeService;
  let inscricoes: InscricaoService;
  let relogio: Date;

  beforeEach(() => {
    repos = criarRepos();
    categorias = new CategoriaRepositoryFake();
    relogio = AGORA;
    const transacao = new TransacaoFake(repos);
    service = new AtividadeService(
      repos.atividades,
      repos.inscricoes,
      categorias,
      transacao,
      () => relogio,
    );
    inscricoes = new InscricaoService(
      repos.atividades,
      repos.inscricoes,
      repos.presencas,
      transacao,
      () => relogio,
    );
  });

  async function inscrever(atividadeId: number, quantidade: number) {
    for (let numero = 1; numero <= quantidade; numero++) {
      await inscricoes.inscreverPeloSite(atividadeId, {
        nome: `Pessoa ${numero}`,
        telefone: `629000000${String(numero).padStart(2, "0")}`,
      });
    }
  }

  it("cria a atividade como rascunho, com o período tirado dos encontros", async () => {
    const criada = await service.criar({
      ...oficinaNova,
      encontros: [
        { inicio: daqui(72), fim: daqui(74) },
        { inicio: daqui(48), fim: daqui(50) },
      ],
    });

    expect(criada.status).toBe("RASCUNHO");
    expect(criada.inicio).toEqual(daqui(48));
    expect(criada.fim).toEqual(daqui(74));
    expect(criada.encontros.map((encontro) => encontro.inicio)).toEqual([daqui(48), daqui(72)]);
    expect(criada.vagasLivres).toBe(6);
  });

  it("recusa categoria que não existe", async () => {
    await expect(service.criar({ ...oficinaNova, categoriaIds: [7] })).rejects.toThrow(
      "Categoria não encontrada.",
    );
  });

  it("não mostra rascunho nem atividade encerrada na agenda pública", async () => {
    await service.criar(oficinaNova);
    await criarOficina(repos, { titulo: "Oficina de violão" });
    await criarEvento(repos, {
      titulo: "Sarau que já passou",
      encontros: [{ inicio: daqui(-5), fim: daqui(-2) }],
    });

    const agenda = await service.listarPublicas({ pagina: 1, tamanho: 9 });

    expect(agenda.itens.map((atividade) => atividade.titulo)).toEqual(["Oficina de violão"]);
    await expect(service.buscarPublica(1)).rejects.toThrow(NaoEncontradoErro);
  });

  it("busca pelo título sem diferenciar acento", async () => {
    await criarOficina(repos, { titulo: "Oficina de violão" });
    await criarEvento(repos);

    const agenda = await service.listarPublicas({ busca: "violao", pagina: 1, tamanho: 9 });

    expect(agenda.total).toBe(1);
  });

  it("separa as atividades que vêm das que já passaram", async () => {
    await criarOficina(repos, { titulo: "Futura" });
    await criarEvento(repos, {
      titulo: "Passada",
      encontros: [{ inicio: daqui(-5), fim: daqui(-2) }],
    });

    const proximas = await service.listar({ quando: "proximas", pagina: 1, tamanho: 10 });
    const passadas = await service.listar({ quando: "passadas", pagina: 1, tamanho: 10 });
    const todas = await service.listar({ quando: "todas", pagina: 1, tamanho: 10 });

    expect(proximas.itens.map((atividade) => atividade.titulo)).toEqual(["Futura"]);
    expect(passadas.itens.map((atividade) => atividade.titulo)).toEqual(["Passada"]);
    expect(todas.total).toBe(2);
  });

  it("recusa publicar atividade que já terminou", async () => {
    const rascunho = await service.criar(oficinaNova);
    relogio = daqui(60);

    await expect(service.publicar(rascunho.id)).rejects.toThrow(
      "Não dá para publicar uma atividade que já terminou.",
    );
  });

  it("só publica rascunho e só cancela atividade publicada", async () => {
    const rascunho = await service.criar(oficinaNova);

    await expect(service.cancelar(rascunho.id)).rejects.toThrow(RegraDeNegocioErro);
    const publicada = await service.publicar(rascunho.id);
    await expect(service.publicar(rascunho.id)).rejects.toThrow(RegraDeNegocioErro);

    expect(publicada.status).toBe("PUBLICADA");
    expect(publicada.inscricoesAbertas).toBe(true);
  });

  it("recusa reduzir as vagas abaixo do número de confirmadas", async () => {
    const oficina = await criarOficina(repos, { vagas: 3 });
    await inscrever(oficina.id, 3);
    const atual = await service.buscar(oficina.id);

    await expect(service.atualizar(oficina.id, edicao(atual, { vagas: 2 }))).rejects.toThrow(
      VagasInsuficientesErro,
    );
    await expect(service.atualizar(oficina.id, edicao(atual, { vagas: 2 }))).rejects.toThrow(
      "Há 3 inscrições confirmadas. Cancele inscrições antes de reduzir as vagas.",
    );
    expect((await service.buscar(oficina.id)).vagas).toBe(3);
  });

  it("promove da lista de espera quando as vagas aumentam", async () => {
    const oficina = await criarOficina(repos, { vagas: 2 });
    await inscrever(oficina.id, 5);
    const atual = await service.buscar(oficina.id);

    const maior = await service.atualizar(oficina.id, edicao(atual, { vagas: 4 }));

    expect(maior.confirmadas).toBe(4);
    expect(maior.espera).toBe(1);
    expect(maior.vagasLivres).toBe(0);
  });

  it("recusa alterar atividade cancelada e trocar o tipo", async () => {
    const oficina = await criarOficina(repos);
    const atual = await service.buscar(oficina.id);

    await expect(
      service.atualizar(oficina.id, edicao(atual, { tipo: "EVENTO", vagas: null })),
    ).rejects.toThrow("O tipo da atividade não muda depois de criada.");

    await service.cancelar(oficina.id);
    await expect(service.atualizar(oficina.id, edicao(atual))).rejects.toThrow(
      "Atividade cancelada não pode ser alterada.",
    );
  });

  it("ao salvar, mantém, cria e remove encontros", async () => {
    const oficina = await criarOficina(repos, {
      encontros: [
        { inicio: daqui(24), fim: daqui(26) },
        { inicio: daqui(48), fim: daqui(50) },
      ],
    });
    const atual = await service.buscar(oficina.id);
    const [primeiro] = atual.encontros;

    const salva = await service.atualizar(
      oficina.id,
      edicao(atual, {
        encontros: [
          { id: primeiro.id, inicio: daqui(30), fim: daqui(32) },
          { inicio: daqui(96), fim: daqui(98) },
        ],
      }),
    );

    expect(salva.encontros).toHaveLength(2);
    expect(salva.encontros[0]).toEqual({ id: primeiro.id, inicio: daqui(30), fim: daqui(32) });
    expect(salva.encontros[1].inicio).toEqual(daqui(96));
    expect(salva.fim).toEqual(daqui(98));
  });

  it("recusa remover encontro que já tem presença", async () => {
    const oficina = await criarOficina(repos, {
      encontros: [
        { inicio: daqui(24), fim: daqui(26) },
        { inicio: daqui(48), fim: daqui(50) },
      ],
    });
    await inscrever(oficina.id, 1);
    const atual = await service.buscar(oficina.id);
    const [primeiro, segundo] = atual.encontros;
    await repos.presencas.marcar(1, primeiro.id);

    await expect(
      service.atualizar(oficina.id, edicao(atual, { encontros: [segundo] })),
    ).rejects.toThrow("Este encontro já tem presença registrada e não pode ser removido.");
    await expect(
      service.atualizar(
        oficina.id,
        edicao(atual, { encontros: [{ ...primeiro, id: 99 }, segundo] }),
      ),
    ).rejects.toThrow("Encontro não encontrado.");
  });

  it("recusa excluir atividade que tem inscrições", async () => {
    const oficina = await criarOficina(repos);
    const semInscricao = await service.criar(oficinaNova);
    await inscrever(oficina.id, 1);

    await expect(service.excluir(oficina.id)).rejects.toThrow(
      "Esta atividade tem inscrições. Cancele a atividade em vez de excluir.",
    );
    await service.excluir(semInscricao.id);
    await expect(service.buscar(semInscricao.id)).rejects.toThrow(NaoEncontradoErro);
  });

  it("cancelar a atividade mantém as inscrições", async () => {
    const oficina = await criarOficina(repos);
    await inscrever(oficina.id, 2);

    const cancelada = await service.cancelar(oficina.id);

    expect(cancelada.status).toBe("CANCELADA");
    expect(cancelada.confirmadas).toBe(2);
    expect(cancelada.inscricoesAbertas).toBe(false);
  });
});
