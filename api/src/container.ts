import type { Config } from "./config";
import { AtividadeController } from "./controllers/AtividadeController";
import { AuthController } from "./controllers/AuthController";
import { CategoriaController } from "./controllers/CategoriaController";
import { InscricaoController } from "./controllers/InscricaoController";
import { OrganizacaoController } from "./controllers/OrganizacaoController";
import { PresencaController } from "./controllers/PresencaController";
import { RelatorioController } from "./controllers/RelatorioController";
import { UsuarioController } from "./controllers/UsuarioController";
import type { PrismaClient } from "./generated/prisma/client";
import { PrismaAtividadeRepository } from "./repositories/PrismaAtividadeRepository";
import { PrismaCategoriaRepository } from "./repositories/PrismaCategoriaRepository";
import { PrismaInscricaoRepository } from "./repositories/PrismaInscricaoRepository";
import { PrismaOrganizacaoRepository } from "./repositories/PrismaOrganizacaoRepository";
import { PrismaPresencaRepository } from "./repositories/PrismaPresencaRepository";
import { PrismaTransacao } from "./repositories/PrismaTransacao";
import { PrismaUsuarioRepository } from "./repositories/PrismaUsuarioRepository";
import { AtividadeService } from "./services/AtividadeService";
import { AuthService } from "./services/AuthService";
import { CategoriaService } from "./services/CategoriaService";
import { InscricaoService } from "./services/InscricaoService";
import { OrganizacaoService } from "./services/OrganizacaoService";
import { PresencaService } from "./services/PresencaService";
import { RelatorioService } from "./services/RelatorioService";
import { UsuarioService } from "./services/UsuarioService";

// único lugar que dá new em repositório, serviço e controller.
// cada serviço recebe pelo construtor os repositórios de que precisa
export function montarContainer(prisma: PrismaClient, config: Config) {
  const usuarios = new PrismaUsuarioRepository(prisma);
  const categorias = new PrismaCategoriaRepository(prisma);
  const organizacao = new PrismaOrganizacaoRepository(prisma);
  const atividades = new PrismaAtividadeRepository(prisma);
  const inscricoes = new PrismaInscricaoRepository(prisma);
  const presencas = new PrismaPresencaRepository(prisma);
  const transacao = new PrismaTransacao(prisma);

  const authService = new AuthService(usuarios, config.jwtSecret);
  const usuarioService = new UsuarioService(usuarios);
  const categoriaService = new CategoriaService(categorias);
  const organizacaoService = new OrganizacaoService(organizacao);
  const atividadeService = new AtividadeService(atividades, inscricoes, categorias, transacao);
  const inscricaoService = new InscricaoService(atividades, inscricoes, presencas, transacao);
  const presencaService = new PresencaService(atividades, inscricoes, presencas);
  const relatorioService = new RelatorioService(atividades, inscricoes, presencas);

  return {
    // o middleware autenticar precisa dele para validar o token
    authService,
    auth: new AuthController(authService),
    usuarios: new UsuarioController(usuarioService),
    categorias: new CategoriaController(categoriaService),
    organizacao: new OrganizacaoController(organizacaoService),
    atividades: new AtividadeController(atividadeService),
    inscricoes: new InscricaoController(inscricaoService),
    presencas: new PresencaController(presencaService),
    relatorios: new RelatorioController(relatorioService),
  };
}

export type Container = ReturnType<typeof montarContainer>;
