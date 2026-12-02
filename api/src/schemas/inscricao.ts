import { z } from "zod";
import { buscaSchema, filtroSchema, paginacaoSchema, telefoneSchema } from "./comum";

const nomeInvalido = "Informe o nome de quem vai participar.";

// tira os espaços das pontas e deixa um só entre as palavras antes de medir
const nomeSchema = z
  .string(nomeInvalido)
  .transform((nome) => nome.trim().replace(/\s+/g, " "))
  .pipe(z.string().min(3, nomeInvalido).max(80, nomeInvalido));

export const inscricaoEquipeSchema = z.object({
  nome: nomeSchema,
  telefone: telefoneSchema,
});

// pelo site a inscrição só entra com o aviso de privacidade aceito
export const inscricaoSiteSchema = inscricaoEquipeSchema.extend({
  aceite: z.literal(true, "Marque que você leu o aviso de privacidade."),
});

// o código é gravado em maiúsculas. aceita o endereço digitado em minúsculas
export const codigoSchema = z.object({
  codigo: z.string().trim().toUpperCase(),
});

export const filtroInscricoesSchema = paginacaoSchema.extend({
  busca: buscaSchema,
  status: filtroSchema(["CONFIRMADA", "ESPERA", "CANCELADA"]),
});

export const chamadaSchema = z.object({
  id: z.coerce
    .number("Identificador inválido.")
    .int("Identificador inválido.")
    .positive("Identificador inválido."),
  encontroId: z.coerce
    .number("Identificador inválido.")
    .int("Identificador inválido.")
    .positive("Identificador inválido."),
});

export const presencaSchema = z.object({
  encontroId: z
    .number("Informe o encontro.")
    .int("Informe o encontro.")
    .positive("Informe o encontro."),
  presente: z.boolean("Informe se a pessoa está presente."),
});
