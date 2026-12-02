import { z } from "zod";
import { dataSchema } from "./comum";

export const periodoSchema = z
  .object({
    de: dataSchema("Informe o período."),
    ate: dataSchema("Informe o período."),
  })
  .refine((periodo) => periodo.ate >= periodo.de, {
    message: "O fim do período precisa ser depois do início.",
    path: ["ate"],
  });
