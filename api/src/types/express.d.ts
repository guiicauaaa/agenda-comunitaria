import type { Sessao } from "../domain/tipos";

declare global {
  namespace Express {
    interface Request {
      // preenchido pelo middleware autenticar
      usuario?: Sessao;
    }
  }
}
