import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { ErroDeDominio } from "../domain/erros";

// último middleware da cadeia: transforma qualquer erro na resposta { erro, campos? }
export function tratarErros(erro: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (erro instanceof ErroDeDominio) {
    res.status(erro.status).json({ erro: erro.message });
    return;
  }

  if (erro instanceof ZodError) {
    const campos: Record<string, string> = {};
    for (const issue of erro.issues) {
      // fica só a primeira mensagem de cada campo
      campos[String(issue.path[0])] ??= issue.message;
    }
    res.status(400).json({ erro: "Confira os campos.", campos });
    return;
  }

  // corpo que não é um JSON válido, recusado pelo express.json
  if (erro instanceof SyntaxError && "status" in erro && erro.status === 400) {
    res.status(400).json({ erro: "Requisição inválida." });
    return;
  }

  console.error(erro);
  res.status(500).json({ erro: "Algo deu errado. Tente de novo." });
}
