import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { autenticar } from "../src/middlewares/autenticar";
import { exigirPerfil } from "../src/middlewares/exigirPerfil";
import { tratarErros } from "../src/middlewares/tratarErros";
import { AuthService } from "../src/services/AuthService";
import { UsuarioService } from "../src/services/UsuarioService";
import { UsuarioRepositoryFake } from "./fakes/UsuarioRepositoryFake";

describe("autenticar e exigirPerfil", () => {
  let app: express.Express;
  let repositorio: UsuarioRepositoryFake;
  let tokenDoAdmin: string;
  let tokenDoOperador: string;

  beforeEach(async () => {
    repositorio = new UsuarioRepositoryFake();
    const auth = new AuthService(repositorio, "segredo-de-teste-com-mais-de-32-caracteres");
    const usuarios = new UsuarioService(repositorio);

    await usuarios.criar({
      nome: "Ana Souza",
      email: "ana@exemplo.com",
      senha: "senha-da-ana",
      perfil: "ADMIN",
    });
    await usuarios.criar({
      nome: "Bruno Lima",
      email: "bruno@exemplo.com",
      senha: "senha-do-bruno",
      perfil: "OPERADOR",
    });
    tokenDoAdmin = (await auth.entrar("ana@exemplo.com", "senha-da-ana")).token;
    tokenDoOperador = (await auth.entrar("bruno@exemplo.com", "senha-do-bruno")).token;

    app = express();
    app.get("/equipe", autenticar(auth), (req, res) => {
      res.json(req.usuario);
    });
    app.get("/admin", autenticar(auth), exigirPerfil("ADMIN"), (_req, res) => {
      res.json({ ok: true });
    });
    app.use(tratarErros);
  });

  it("barra pedido sem token", async () => {
    const semCabecalho = await request(app).get("/equipe");
    const tokenRuim = await request(app).get("/equipe").set("Authorization", "Bearer abc");

    expect(semCabecalho.status).toBe(401);
    expect(semCabecalho.body).toEqual({ erro: "Faça login para continuar." });
    expect(tokenRuim.status).toBe(401);
  });

  it("guarda a sessão de quem está logado", async () => {
    const resposta = await request(app)
      .get("/equipe")
      .set("Authorization", `Bearer ${tokenDoOperador}`);

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({ id: 2, perfil: "OPERADOR" });
  });

  it("barra quem foi desativado depois de entrar", async () => {
    await repositorio.atualizar(2, { ativo: false });

    const resposta = await request(app)
      .get("/equipe")
      .set("Authorization", `Bearer ${tokenDoOperador}`);

    expect(resposta.status).toBe(401);
    expect(resposta.body).toEqual({ erro: "Faça login para continuar." });
  });

  it("barra o operador em rota de administrador", async () => {
    const resposta = await request(app)
      .get("/admin")
      .set("Authorization", `Bearer ${tokenDoOperador}`);

    expect(resposta.status).toBe(403);
    expect(resposta.body).toEqual({ erro: "Você não tem permissão para isso." });
  });

  it("deixa o administrador passar", async () => {
    const resposta = await request(app)
      .get("/admin")
      .set("Authorization", `Bearer ${tokenDoAdmin}`);

    expect(resposta.status).toBe(200);
  });
});
