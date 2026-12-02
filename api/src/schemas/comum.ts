import { z } from "zod";
import { soDigitos } from "../util/texto";

export const idSchema = z.object({
  id: z.coerce
    .number("Identificador inválido.")
    .int("Identificador inválido.")
    .positive("Identificador inválido."),
});

// aceita com máscara e com o 55 na frente. guarda só os dígitos, com DDD
export const telefoneSchema = z
  .string("Informe o telefone com DDD.")
  .transform(soDigitos)
  .transform((digitos) =>
    digitos.length >= 12 && digitos.startsWith("55") ? digitos.slice(2) : digitos,
  )
  .refine(
    (digitos) => digitos.length === 10 || digitos.length === 11,
    "Informe o telefone com DDD.",
  );

// data e hora em texto ISO 8601 com fuso, como "2026-12-05T14:00:00-03:00"
export function dataSchema(mensagem: string) {
  return z.iso.datetime({ offset: true, error: mensagem }).transform((texto) => new Date(texto));
}

// na consulta, parâmetro vazio vale como ausente
const vazioComoAusente = (valor: unknown) => (valor === "" ? undefined : valor);

export function filtroSchema<T extends string>(valores: readonly [T, ...T[]]) {
  return z.preprocess(vazioComoAusente, z.enum(valores, "Filtro inválido.").optional());
}

export const numeroDeFiltroSchema = z.preprocess(
  vazioComoAusente,
  z.coerce
    .number("Filtro inválido.")
    .int("Filtro inválido.")
    .positive("Filtro inválido.")
    .optional(),
);

export const buscaSchema = z
  .string()
  .trim()
  .max(80, "A busca pode ter até 80 caracteres.")
  .optional()
  .transform((texto) => texto || undefined);

export const paginacaoSchema = z.object({
  pagina: z.coerce
    .number("Página inválida.")
    .int("Página inválida.")
    .min(1, "Página inválida.")
    .default(1),
  tamanho: z.coerce
    .number("Tamanho de página inválido.")
    .int("Tamanho de página inválido.")
    .min(1, "Tamanho de página inválido.")
    .max(50, "Tamanho de página inválido.")
    .default(10),
});
