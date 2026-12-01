import { beforeEach, describe, expect, it } from "vitest";
import { NaoEncontradoErro, RegraDeNegocioErro } from "../src/domain/erros";
import { CategoriaService } from "../src/services/CategoriaService";
import { CategoriaRepositoryFake } from "./fakes/CategoriaRepositoryFake";

describe("CategoriaService", () => {
  let service: CategoriaService;

  beforeEach(() => {
    service = new CategoriaService(new CategoriaRepositoryFake());
  });

  it("lista as categorias em ordem de nome", async () => {
    await service.criar("Música");
    await service.criar("Artesanato");

    const categorias = await service.listar();

    expect(categorias.map((categoria) => categoria.nome)).toEqual(["Artesanato", "Música"]);
  });

  it("recusa nome repetido sem diferenciar maiúsculas", async () => {
    await service.criar("Música");

    await expect(service.criar("música")).rejects.toThrow(RegraDeNegocioErro);
  });

  it("responde não encontrada ao excluir categoria que não existe", async () => {
    await expect(service.excluir(99)).rejects.toThrow(NaoEncontradoErro);
  });

  it("exclui a categoria", async () => {
    const categoria = await service.criar("Esporte");

    await service.excluir(categoria.id);

    expect(await service.listar()).toEqual([]);
  });
});
