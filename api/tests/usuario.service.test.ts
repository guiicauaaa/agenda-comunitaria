import { beforeEach, describe, expect, it } from "vitest";
import { NaoEncontradoErro, RegraDeNegocioErro } from "../src/domain/erros";
import { UsuarioService } from "../src/services/UsuarioService";
import { UsuarioRepositoryFake } from "./fakes/UsuarioRepositoryFake";

const ana = { nome: "Ana Souza", email: "ana@exemplo.com", senha: "senha-da-ana" };

describe("UsuarioService", () => {
  let repositorio: UsuarioRepositoryFake;
  let service: UsuarioService;

  beforeEach(() => {
    repositorio = new UsuarioRepositoryFake();
    service = new UsuarioService(repositorio);
  });

  it("guarda a senha em hash e marca como provisória", async () => {
    const criado = await service.criar({ ...ana, perfil: "OPERADOR" });

    const guardado = await repositorio.buscarPorId(criado.id);
    expect(guardado?.senhaHash).not.toBe(ana.senha);
    expect(guardado?.senhaHash).toMatch(/^\$2/);
    expect(criado.senhaProvisoria).toBe(true);
    expect(criado).not.toHaveProperty("senhaHash");
  });

  it("recusa e-mail repetido", async () => {
    await service.criar({ ...ana, perfil: "OPERADOR" });

    await expect(service.criar({ ...ana, nome: "Outra Ana", perfil: "ADMIN" })).rejects.toThrow(
      "Já existe um usuário com este e-mail.",
    );
  });

  it("impede o administrador de alterar o próprio acesso", async () => {
    const admin = await service.criar({ ...ana, perfil: "ADMIN" });

    await expect(
      service.atualizar(admin.id, { nome: ana.nome, perfil: "OPERADOR", ativo: true }, admin.id),
    ).rejects.toThrow(RegraDeNegocioErro);
    await expect(
      service.atualizar(admin.id, { nome: ana.nome, perfil: "ADMIN", ativo: false }, admin.id),
    ).rejects.toThrow("Você não pode alterar o seu próprio acesso.");

    const renomeado = await service.atualizar(
      admin.id,
      { nome: "Ana S. Lima", perfil: "ADMIN", ativo: true },
      admin.id,
    );
    expect(renomeado.nome).toBe("Ana S. Lima");
  });

  it("a senha nova definida pelo administrador volta a ser provisória", async () => {
    const admin = await service.criar({ ...ana, perfil: "ADMIN" });
    const operador = await service.criar({
      nome: "Bruno Lima",
      email: "bruno@exemplo.com",
      senha: "senha-do-bruno",
      perfil: "OPERADOR",
    });
    await repositorio.atualizar(operador.id, { senhaProvisoria: false });

    const atualizado = await service.atualizar(
      operador.id,
      { nome: "Bruno Lima", perfil: "OPERADOR", ativo: true, senha: "outra-senha-123" },
      admin.id,
    );

    expect(atualizado.senhaProvisoria).toBe(true);
  });

  it("responde não encontrado para usuário que não existe", async () => {
    await expect(
      service.atualizar(99, { nome: "Ninguém", perfil: "OPERADOR", ativo: true }, 1),
    ).rejects.toThrow(NaoEncontradoErro);
  });
});
