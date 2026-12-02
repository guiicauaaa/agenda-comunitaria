import cors from "cors";
import express from "express";
import type { Container } from "./container";
import { tratarErros } from "./middlewares/tratarErros";
import { rotasInternas } from "./routes/internas";
import { rotasPublicas } from "./routes/publicas";

export function criarApp(container: Container, webUrl: string) {
  const app = express();

  // a hospedagem fica na frente da API: sem isso o limite de pedidos veria um IP só
  app.set("trust proxy", 1);

  app.use(
    cors({
      origin: webUrl,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  );
  app.use(express.json());

  app.use(rotasPublicas(container));
  app.use(rotasInternas(container));

  app.use((_req, res) => {
    res.status(404).json({ erro: "Rota não encontrada." });
  });
  app.use(tratarErros);

  return app;
}
