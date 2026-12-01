import express from "express";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { NaoEncontradoErro } from "../src/domain/erros";
import { tratarErros } from "../src/middlewares/tratarErros";

// um app pequeno, só com rotas que falham de cada jeito
function criarApp() {
  const app = express();
  app.use(express.json());

  app.get("/dominio", async () => {
    throw new NaoEncontradoErro("Atividade não encontrada.");
  });

  app.post("/validacao", async (req, res) => {
    const schema = z.object({
      nome: z.string("Informe o nome.").min(3, "Informe o nome."),
      vagas: z.number("Informe as vagas."),
    });
    res.json(schema.parse(req.body));
  });

  app.get("/inesperado", async () => {
    throw new Error("falha na conexão com o banco");
  });

  app.use(tratarErros);
  return app;
}

describe("tratarErros", () => {
  it("responde com o status e a mensagem do erro de domínio", async () => {
    const resposta = await request(criarApp()).get("/dominio");

    expect(resposta.status).toBe(404);
    expect(resposta.body).toEqual({ erro: "Atividade não encontrada." });
  });

  it("responde 400 com uma mensagem por campo quando a entrada é inválida", async () => {
    const resposta = await request(criarApp()).post("/validacao").send({ nome: "a" });

    expect(resposta.status).toBe(400);
    expect(resposta.body).toEqual({
      erro: "Confira os campos.",
      campos: { nome: "Informe o nome.", vagas: "Informe as vagas." },
    });
  });

  it("responde 400 quando o corpo não é um JSON válido", async () => {
    const resposta = await request(criarApp())
      .post("/validacao")
      .set("Content-Type", "application/json")
      .send("{ nome: ");

    expect(resposta.status).toBe(400);
    expect(resposta.body).toEqual({ erro: "Requisição inválida." });
  });

  it("responde 500 sem mostrar o detalhe de um erro inesperado", async () => {
    const console = vi.spyOn(globalThis.console, "error").mockImplementation(() => {});

    const resposta = await request(criarApp()).get("/inesperado");

    expect(resposta.status).toBe(500);
    expect(resposta.body).toEqual({ erro: "Algo deu errado. Tente de novo." });
    expect(console).toHaveBeenCalledOnce();
    console.mockRestore();
  });
});
