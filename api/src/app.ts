import cors from "cors";
import express from "express";
import type { Container } from "./container";
import { tratarErros } from "./middlewares/tratarErros";
import { rotasPublicas } from "./routes/publicas";

export function criarApp(container: Container, webUrl: string) {
  const app = express();

  app.use(cors({ origin: webUrl }));
  app.use(express.json());

  app.use(rotasPublicas(container));

  app.use((_req, res) => {
    res.status(404).json({ erro: "Rota não encontrada." });
  });
  app.use(tratarErros);

  return app;
}
