import type { NextFunction, Request, Response } from "express";
import { NaoAutenticadoErro } from "../domain/erros";
import type { Sessao } from "../domain/tipos";
import type { AuthService } from "../services/AuthService";

const PREFIXO = "Bearer ";

// lê o token do cabeçalho Authorization e guarda a sessão em req.usuario
export function autenticar(auth: AuthService) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    const cabecalho = req.headers.authorization;
    if (!cabecalho?.startsWith(PREFIXO)) {
      throw new NaoAutenticadoErro("Faça login para continuar.");
    }

    req.usuario = await auth.validarToken(cabecalho.slice(PREFIXO.length));
    next();
  };
}

// a sessão de quem fez o pedido, para os controllers das rotas internas
export function sessaoDe(req: Request): Sessao {
  if (!req.usuario) {
    throw new NaoAutenticadoErro("Faça login para continuar.");
  }
  return req.usuario;
}
