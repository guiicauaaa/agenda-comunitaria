import type { Request, Response } from "express";
import { idSchema } from "../schemas/comum";
import { categoriaSchema } from "../schemas/organizacao";
import type { CategoriaService } from "../services/CategoriaService";

export class CategoriaController {
  constructor(private readonly categorias: CategoriaService) {}

  listar = async (_req: Request, res: Response) => {
    res.json(await this.categorias.listar());
  };

  criar = async (req: Request, res: Response) => {
    const { nome } = categoriaSchema.parse(req.body);
    res.status(201).json(await this.categorias.criar(nome));
  };

  excluir = async (req: Request, res: Response) => {
    const { id } = idSchema.parse(req.params);
    await this.categorias.excluir(id);
    res.status(204).end();
  };
}
