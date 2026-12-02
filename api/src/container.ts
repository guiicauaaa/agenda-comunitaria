import type { Config } from "./config";
import { AuthController } from "./controllers/AuthController";
import { CategoriaController } from "./controllers/CategoriaController";
import { OrganizacaoController } from "./controllers/OrganizacaoController";
import { UsuarioController } from "./controllers/UsuarioController";
import type { PrismaClient } from "./generated/prisma/client";
import { PrismaCategoriaRepository } from "./repositories/PrismaCategoriaRepository";
import { PrismaOrganizacaoRepository } from "./repositories/PrismaOrganizacaoRepository";
import { PrismaUsuarioRepository } from "./repositories/PrismaUsuarioRepository";
import { AuthService } from "./services/AuthService";
import { CategoriaService } from "./services/CategoriaService";
import { OrganizacaoService } from "./services/OrganizacaoService";
import { UsuarioService } from "./services/UsuarioService";

// único lugar que dá new em repositório, serviço e controller
export function montarContainer(prisma: PrismaClient, config: Config) {
  const usuarioRepository = new PrismaUsuarioRepository(prisma);
  const categoriaRepository = new PrismaCategoriaRepository(prisma);
  const organizacaoRepository = new PrismaOrganizacaoRepository(prisma);

  const authService = new AuthService(usuarioRepository, config.jwtSecret);
  const usuarioService = new UsuarioService(usuarioRepository);
  const categoriaService = new CategoriaService(categoriaRepository);
  const organizacaoService = new OrganizacaoService(organizacaoRepository);

  return {
    // o middleware autenticar precisa dele para validar o token
    authService,
    auth: new AuthController(authService),
    usuarios: new UsuarioController(usuarioService),
    categorias: new CategoriaController(categoriaService),
    organizacao: new OrganizacaoController(organizacaoService),
  };
}

export type Container = ReturnType<typeof montarContainer>;
