import type { NextFunction, Request, Response } from "express";
import { SemPermissaoErro } from "../domain/erros";
import type { Perfil } from "../domain/tipos";
import { sessaoDe } from "./autenticar";

export function exigirPerfil(perfil: Perfil) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (sessaoDe(req).perfil !== perfil) {
      throw new SemPermissaoErro("Você não tem permissão para isso.");
    }
    next();
  };
}
