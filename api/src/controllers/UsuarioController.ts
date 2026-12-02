import type { Request, Response } from "express";
import { sessaoDe } from "../middlewares/autenticar";
import { idSchema } from "../schemas/comum";
import { edicaoUsuarioSchema, novoUsuarioSchema } from "../schemas/usuario";
import type { UsuarioService } from "../services/UsuarioService";

export class UsuarioController {
  constructor(private readonly usuarios: UsuarioService) {}

  listar = async (_req: Request, res: Response) => {
    res.json(await this.usuarios.listar());
  };

  criar = async (req: Request, res: Response) => {
    const dados = novoUsuarioSchema.parse(req.body);
    res.status(201).json(await this.usuarios.criar(dados));
  };

  atualizar = async (req: Request, res: Response) => {
    const { id } = idSchema.parse(req.params);
    const dados = edicaoUsuarioSchema.parse(req.body);
    res.json(await this.usuarios.atualizar(id, dados, sessaoDe(req).id));
  };
}
