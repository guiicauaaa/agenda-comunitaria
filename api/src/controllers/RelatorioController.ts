import type { Request, Response } from "express";
import { periodoSchema } from "../schemas/relatorio";
import type { RelatorioService } from "../services/RelatorioService";

export class RelatorioController {
  constructor(private readonly relatorios: RelatorioService) {}

  participacao = async (req: Request, res: Response) => {
    const { de, ate } = periodoSchema.parse(req.query);
    res.json(await this.relatorios.participacao(de, ate));
  };
}
