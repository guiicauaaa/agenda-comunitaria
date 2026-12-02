import { z } from "zod";

const emailSchema = z
  .string("Informe um e-mail válido.")
  .trim()
  .toLowerCase()
  .pipe(z.email("Informe um e-mail válido.").max(120, "Informe um e-mail válido."));

// o bcrypt ignora o que passa de 72 caracteres
const senhaSchema = z
  .string("A senha precisa ter de 8 a 72 caracteres.")
  .min(8, "A senha precisa ter de 8 a 72 caracteres.")
  .max(72, "A senha precisa ter de 8 a 72 caracteres.");

const nomeSchema = z
  .string("Informe o nome.")
  .trim()
  .min(3, "Informe o nome.")
  .max(80, "Informe o nome.");

const perfilSchema = z.enum(["ADMIN", "OPERADOR"], "Escolha o perfil.");

export const loginSchema = z.object({
  email: emailSchema,
  senha: z.string("Informe a senha.").min(1, "Informe a senha."),
});

export const trocaDeSenhaSchema = z.object({
  senhaAtual: z.string("Informe a senha atual.").min(1, "Informe a senha atual."),
  novaSenha: senhaSchema,
});

export const novoUsuarioSchema = z.object({
  nome: nomeSchema,
  email: emailSchema,
  senha: senhaSchema,
  perfil: perfilSchema,
});

export const edicaoUsuarioSchema = z.object({
  nome: nomeSchema,
  perfil: perfilSchema,
  ativo: z.boolean("Informe se o usuário está ativo."),
  senha: senhaSchema.optional(),
});
