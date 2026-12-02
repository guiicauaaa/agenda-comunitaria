import { Router } from "express";
import type { Container } from "../container";
import { autenticar } from "../middlewares/autenticar";
import { exigirPerfil } from "../middlewares/exigirPerfil";

// rotas da equipe. cada linha diz quem pode: equipe (qualquer perfil logado) ou admin
export function rotasInternas(container: Container): Router {
  const { auth, usuarios, atividades, inscricoes, presencas, relatorios } = container;
  const { categorias, organizacao } = container;
  const router = Router();

  const equipe = autenticar(container.authService);
  const admin = [equipe, exigirPerfil("ADMIN")];

  router.put("/auth/senha", equipe, auth.trocarSenha);

  router.get("/atividades", equipe, atividades.listar);
  router.get("/atividades/:id", equipe, atividades.buscar);
  router.post("/atividades", admin, atividades.criar);
  router.put("/atividades/:id", admin, atividades.atualizar);
  router.post("/atividades/:id/publicar", admin, atividades.publicar);
  router.post("/atividades/:id/cancelar", admin, atividades.cancelar);
  router.delete("/atividades/:id", admin, atividades.excluir);

  router.get("/atividades/:id/inscricoes", equipe, inscricoes.listar);
  router.post("/atividades/:id/inscricoes", equipe, inscricoes.inscreverPelaEquipe);
  router.post("/inscricoes/:id/cancelar", equipe, inscricoes.cancelar);
  router.delete("/inscricoes/:id", admin, inscricoes.apagar);

  router.get("/atividades/:id/encontros/:encontroId/chamada", equipe, presencas.chamada);
  router.patch("/inscricoes/:id/presenca", equipe, presencas.marcar);

  router.get("/relatorios/participacao", admin, relatorios.participacao);

  router.post("/categorias", admin, categorias.criar);
  router.delete("/categorias/:id", admin, categorias.excluir);
  router.put("/organizacao", admin, organizacao.salvar);

  router.get("/usuarios", admin, usuarios.listar);
  router.post("/usuarios", admin, usuarios.criar);
  router.put("/usuarios/:id", admin, usuarios.atualizar);

  return router;
}
