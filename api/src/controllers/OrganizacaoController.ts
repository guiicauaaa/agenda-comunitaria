import type { Request, Response } from "express";
import { organizacaoSchema } from "../schemas/organizacao";
import type { OrganizacaoService } from "../services/OrganizacaoService";

export class OrganizacaoController {
  constructor(private readonly organizacao: OrganizacaoService) {}

  buscar = async (_req: Request, res: Response) => {
    res.json(await this.organizacao.buscar());
  };

  salvar = async (req: Request, res: Response) => {
    const dados = organizacaoSchema.parse(req.body);
    res.json(await this.organizacao.salvar(dados));
  };
}
