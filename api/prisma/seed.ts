import "dotenv/config";
import { criarPrisma } from "../src/prisma";
import { gerarHash } from "../src/util/senha";
import { criarDemonstracao } from "./demonstracao";

const prisma = criarPrisma(process.env.DATABASE_URL ?? "");

// o primeiro administrador vem das variáveis de ambiente.
// se o e-mail já existe, nada muda: o seed nunca troca a senha de ninguém
async function criarAdministrador() {
  const nome = process.env.ADMIN_NOME;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const senha = process.env.ADMIN_SENHA;

  if (!nome || !email || !senha) {
    throw new Error("Defina ADMIN_NOME, ADMIN_EMAIL e ADMIN_SENHA antes de rodar o seed.");
  }

  const existente = await prisma.usuario.findUnique({ where: { email } });
  if (existente) return;

  await prisma.usuario.create({
    data: { nome, email, senhaHash: await gerarHash(senha), perfil: "ADMIN" },
  });
  console.log(`Administrador criado: ${email}`);
}

async function main() {
  await prisma.organizacao.upsert({
    where: { id: 1 },
    update: {},
    create: { nome: "Minha organização" },
  });
  await criarAdministrador();

  // em produção o seed roda sem SEED_DEMO e cria só a organização e o administrador
  if (process.env.SEED_DEMO === "true") {
    await criarDemonstracao(prisma);
  }
}

main().finally(() => prisma.$disconnect());
