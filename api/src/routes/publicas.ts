import { Router } from "express";
import type { Container } from "../container";
import { limitarPedidos } from "../middlewares/limitarPedidos";

// rotas abertas, sem login
export function rotasPublicas({ auth, categorias, organizacao }: Container): Router {
  const router = Router();

  router.get("/saude", (_req, res) => {
    res.json({ ok: true });
  });

  router.get("/publico/organizacao", organizacao.buscar);
  router.get("/publico/categorias", categorias.listar);

  router.post("/auth/login", limitarPedidos(10), auth.entrar);

  return router;
}
