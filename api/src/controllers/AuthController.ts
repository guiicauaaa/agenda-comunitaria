import type { Request, Response } from "express";
import { sessaoDe } from "../middlewares/autenticar";
import { loginSchema, trocaDeSenhaSchema } from "../schemas/usuario";
import type { AuthService } from "../services/AuthService";

export class AuthController {
  constructor(private readonly auth: AuthService) {}

  entrar = async (req: Request, res: Response) => {
    const { email, senha } = loginSchema.parse(req.body);
    res.json(await this.auth.entrar(email, senha));
  };

  trocarSenha = async (req: Request, res: Response) => {
    const { senhaAtual, novaSenha } = trocaDeSenhaSchema.parse(req.body);
    await this.auth.trocarSenha(sessaoDe(req).id, senhaAtual, novaSenha);
    res.status(204).end();
  };
}
