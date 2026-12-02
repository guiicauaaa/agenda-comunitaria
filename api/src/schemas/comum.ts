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
