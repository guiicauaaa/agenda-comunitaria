import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  WEB_URL: z.string().min(1),
  PORT: z.coerce.number().int().default(3333),
});

export type Config = {
  databaseUrl: string;
  jwtSecret: string;
  webUrl: string;
  porta: number;
};

export function lerConfig(): Config {
  const resultado = schema.safeParse(process.env);

  if (!resultado.success) {
    const variaveis = resultado.error.issues.map((issue) => issue.path[0]).join(", ");
    throw new Error(`Variável de ambiente ausente ou inválida: ${variaveis}`);
  }

  return {
    databaseUrl: resultado.data.DATABASE_URL,
    jwtSecret: resultado.data.JWT_SECRET,
    webUrl: resultado.data.WEB_URL,
    porta: resultado.data.PORT,
  };
}
