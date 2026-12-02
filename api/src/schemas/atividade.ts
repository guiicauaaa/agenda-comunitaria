import { z } from "zod";
import {
  buscaSchema,
  dataSchema,
  filtroSchema,
  numeroDeFiltroSchema,
  paginacaoSchema,
} from "./comum";

const encontroSchema = z
  .object({
    // vem preenchido quando o encontro já existe e está sendo mantido
    id: z.number().int().positive().optional(),
    inicio: dataSchema("Informe a data e a hora de cada encontro."),
    fim: dataSchema("Informe a data e a hora de cada encontro."),
  })
  .refine(
    (encontro) => encontro.fim > encontro.inicio,
    "Em cada encontro, o fim precisa ser depois do início.",
  );

const encontrosSchema = z
  .array(encontroSchema, "Informe ao menos um encontro.")
  .min(1, "Informe ao menos um encontro.");

const camposComuns = {
  titulo: z
    .string("Informe o título.")
    .trim()
    .min(3, "Informe o título.")
    .max(100, "Informe o título."),
  descricao: z
    .string("Descreva a atividade.")
    .trim()
    .min(1, "Descreva a atividade.")
    .max(2000, "Descreva a atividade."),
  local: z
    .string("Informe o local.")
    .trim()
    .min(2, "Informe o local.")
    .max(120, "Informe o local."),
  categoriaIds: z
    .array(z.number().int().positive(), "Escolha até 5 categorias.")
    .max(5, "Escolha até 5 categorias.")
    .refine((ids) => new Set(ids).size === ids.length, "Escolha até 5 categorias.")
    .default([]),
};

const vagasInvalidas = "Informe quantas vagas a oficina tem, de 1 a 500.";

// a oficina exige vagas e aceita vários encontros. o evento tem um encontro só e não tem vagas
export const atividadeSchema = z
  .discriminatedUnion(
    "tipo",
    [
      z.object({
        tipo: z.literal("OFICINA"),
        ...camposComuns,
        vagas: z
          .number(vagasInvalidas)
          .int(vagasInvalidas)
          .min(1, vagasInvalidas)
          .max(500, vagasInvalidas),
        encontros: encontrosSchema.max(40, "A oficina pode ter até 40 encontros."),
      }),
      z.object({
        tipo: z.literal("EVENTO"),
        ...camposComuns,
        encontros: encontrosSchema.max(1, "O evento tem um encontro só."),
      }),
    ],
    "Escolha o tipo.",
  )
  .transform((dados) => ({ ...dados, vagas: dados.tipo === "OFICINA" ? dados.vagas : null }));

export const filtroPublicoSchema = paginacaoSchema.extend({
  busca: buscaSchema,
  categoriaId: numeroDeFiltroSchema,
});

export const filtroInternoSchema = paginacaoSchema.extend({
  busca: buscaSchema,
  status: filtroSchema(["RASCUNHO", "PUBLICADA", "CANCELADA"]),
  quando: filtroSchema(["proximas", "passadas", "todas"]).transform(
    (quando) => quando ?? "proximas",
  ),
});
