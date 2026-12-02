import { Router } from "express";
import type { Container } from "../container";

// rotas abertas, sem login
export function rotasPublicas({ categorias, organizacao }: Container): Router {
  const router = Router();

  router.get("/saude", (_req, res) => {
    res.json({ ok: true });
  });

  router.get("/publico/organizacao", organizacao.buscar);
  router.get("/publico/categorias", categorias.listar);

  return router;
}
