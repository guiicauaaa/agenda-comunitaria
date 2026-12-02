import type { Request, Response } from "express";
import { idSchema } from "../schemas/comum";
import { chamadaSchema, presencaSchema } from "../schemas/inscricao";
import type { PresencaService } from "../services/PresencaService";

export class PresencaController {
  constructor(private readonly presencas: PresencaService) {}

  chamada = async (req: Request, res: Response) => {
    const { id, encontroId } = chamadaSchema.parse(req.params);
    res.json(await this.presencas.chamada(id, encontroId));
  };

  marcar = async (req: Request, res: Response) => {
    const { id } = idSchema.parse(req.params);
    const { encontroId, presente } = presencaSchema.parse(req.body);
    res.json(await this.presencas.marcar(id, encontroId, presente));
  };
}
