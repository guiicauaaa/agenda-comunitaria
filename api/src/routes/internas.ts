import { Router } from "express";
import type { Container } from "../container";
import { autenticar } from "../middlewares/autenticar";
import { exigirPerfil } from "../middlewares/exigirPerfil";

// rotas da equipe. cada linha diz quem pode: equipe (qualquer perfil logado) ou admin
export function rotasInternas(container: Container): Router {
  const { auth, usuarios, categorias, organizacao } = container;
  const router = Router();

  const equipe = autenticar(container.authService);
  const admin = [equipe, exigirPerfil("ADMIN")];

  router.put("/auth/senha", equipe, auth.trocarSenha);

  router.post("/categorias", admin, categorias.criar);
  router.delete("/categorias/:id", admin, categorias.excluir);
  router.put("/organizacao", admin, organizacao.salvar);

  router.get("/usuarios", admin, usuarios.listar);
  router.post("/usuarios", admin, usuarios.criar);
  router.put("/usuarios/:id", admin, usuarios.atualizar);

  return router;
}
