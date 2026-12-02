import { beforeEach, describe, expect, it } from "vitest";
import { NaoAutenticadoErro, RegraDeNegocioErro } from "../src/domain/erros";
import { AuthService } from "../src/services/AuthService";
import { UsuarioService } from "../src/services/UsuarioService";
import { UsuarioRepositoryFake } from "./fakes/UsuarioRepositoryFake";

const SEGREDO = "segredo-de-teste-com-mais-de-32-caracteres";

describe("AuthService", () => {
  let repositorio: UsuarioRepositoryFake;
  let auth: AuthService;
  let usuarios: UsuarioService;

  beforeEach(async () => {
    repositorio = new UsuarioRepositoryFake();
    auth = new AuthService(repositorio, SEGREDO);
    usuarios = new UsuarioService(repositorio);
    await usuarios.criar({
      nome: "Ana Souza",
      email: "ana@exemplo.com",
      senha: "senha-da-ana",
      perfil: "ADMIN",
    });
  });

  it("entra com a senha certa e devolve um token válido", async () => {
    const { token, usuario } = await auth.entrar("ana@exemplo.com", "senha-da-ana");

    expect(usuario).toEqual({
      id: 1,
      nome: "Ana Souza",
      email: "ana@exemplo.com",
      perfil: "ADMIN",
      ativo: true,
      senhaProvisoria: true,
    });
    expect(await auth.validarToken(token)).toEqual({ id: 1, perfil: "ADMIN" });
  });

  it("responde a mesma mensagem para e-mail desconhecido, senha errada e usuário inativo", async () => {
    const mensagem = "E-mail ou senha incorretos.";

    await expect(auth.entrar("ninguem@exemplo.com", "senha-da-ana")).rejects.toThrow(mensagem);
    await expect(auth.entrar("ana@exemplo.com", "senha-errada")).rejects.toThrow(mensagem);

    await repositorio.atualizar(1, { ativo: false });
    await expect(auth.entrar("ana@exemplo.com", "senha-da-ana")).rejects.toThrow(mensagem);
  });

  it("recusa token inválido ou assinado com outra chave", async () => {
    const outro = new AuthService(repositorio, "outra-chave-com-mais-de-32-caracteres-aqui");
    const { token } = await outro.entrar("ana@exemplo.com", "senha-da-ana");

    await expect(auth.validarToken(token)).rejects.toThrow(NaoAutenticadoErro);
    await expect(auth.validarToken("isto-nao-e-um-token")).rejects.toThrow(NaoAutenticadoErro);
  });

  it("o token de quem foi desativado deixa de valer na hora", async () => {
    const { token } = await auth.entrar("ana@exemplo.com", "senha-da-ana");

    await repositorio.atualizar(1, { ativo: false });

    await expect(auth.validarToken(token)).rejects.toThrow("Faça login para continuar.");
  });

  it("a sessão usa o perfil do cadastro, não o que estava no token", async () => {
    const { token } = await auth.entrar("ana@exemplo.com", "senha-da-ana");

    await repositorio.atualizar(1, { perfil: "OPERADOR" });

    expect(await auth.validarToken(token)).toEqual({ id: 1, perfil: "OPERADOR" });
  });

  it("a troca de senha exige a senha atual e tira a marca de provisória", async () => {
    await expect(auth.trocarSenha(1, "senha-errada", "nova-senha-123")).rejects.toThrow(
      "A senha atual não confere.",
    );
    await expect(auth.trocarSenha(1, "senha-da-ana", "senha-da-ana")).rejects.toThrow(
      RegraDeNegocioErro,
    );

    await auth.trocarSenha(1, "senha-da-ana", "nova-senha-123");

    const { usuario } = await auth.entrar("ana@exemplo.com", "nova-senha-123");
    expect(usuario.senhaProvisoria).toBe(false);
  });
});
