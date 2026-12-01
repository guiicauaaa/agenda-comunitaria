import { CategoriaController } from "./controllers/CategoriaController";
import { OrganizacaoController } from "./controllers/OrganizacaoController";
import type { PrismaClient } from "./generated/prisma/client";
import { PrismaCategoriaRepository } from "./repositories/PrismaCategoriaRepository";
import { PrismaOrganizacaoRepository } from "./repositories/PrismaOrganizacaoRepository";
import { CategoriaService } from "./services/CategoriaService";
import { OrganizacaoService } from "./services/OrganizacaoService";

// único lugar que dá new em repositório, serviço e controller
export function montarContainer(prisma: PrismaClient) {
  const categoriaRepository = new PrismaCategoriaRepository(prisma);
  const organizacaoRepository = new PrismaOrganizacaoRepository(prisma);

  const categoriaService = new CategoriaService(categoriaRepository);
  const organizacaoService = new OrganizacaoService(organizacaoRepository);

  return {
    categorias: new CategoriaController(categoriaService),
    organizacao: new OrganizacaoController(organizacaoService),
  };
}

export type Container = ReturnType<typeof montarContainer>;
