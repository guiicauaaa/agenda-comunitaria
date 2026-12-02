import { z } from "zod";
import { telefoneSchema } from "./comum";

export const organizacaoSchema = z.object({
  nome: z
    .string("Informe o nome da organização.")
    .trim()
    .min(2, "Informe o nome da organização.")
    .max(80, "Informe o nome da organização."),
  descricao: z.string().trim().max(500, "A descrição pode ter até 500 caracteres.").default(""),
  telefone: z.literal("").or(telefoneSchema).default(""),
  instagram: z
    .string()
    .trim()
    .transform((perfil) => perfil.replace(/^@/, ""))
    .pipe(z.string().regex(/^[A-Za-z0-9._]{0,30}$/, "Informe só o nome do perfil, sem @."))
    .default(""),
  endereco: z.string().trim().max(160, "O endereço pode ter até 160 caracteres.").default(""),
});

export const categoriaSchema = z.object({
  nome: z
    .string("Informe o nome da categoria.")
    .trim()
    .min(2, "Informe o nome da categoria.")
    .max(40, "Informe o nome da categoria."),
});
