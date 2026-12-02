import { Router } from "express";
import type { Container } from "../container";
import { limitarPedidos } from "../middlewares/limitarPedidos";

// rotas abertas, sem login
export function rotasPublicas(container: Container): Router {
  const { auth, atividades, inscricoes, categorias, organizacao } = container;
  const router = Router();

  router.get("/saude", (_req, res) => {
    res.json({ ok: true });
  });

  router.get("/publico/organizacao", organizacao.buscar);
  router.get("/publico/categorias", categorias.listar);

  router.get("/publico/atividades", atividades.listarPublicas);
  router.get("/publico/atividades/:id", atividades.buscarPublica);
  router.post(
    "/publico/atividades/:id/inscricoes",
    limitarPedidos(20),
    inscricoes.inscreverPeloSite,
  );

  // quem tem o código consulta e cancela a própria inscrição
  router.get("/publico/inscricoes/:codigo", inscricoes.buscarPorCodigo);
  router.post("/publico/inscricoes/:codigo/cancelar", inscricoes.cancelarPorCodigo);

  router.post("/auth/login", limitarPedidos(10), auth.entrar);

  return router;
}
