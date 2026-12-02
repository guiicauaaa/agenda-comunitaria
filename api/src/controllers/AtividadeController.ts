import type { Request, Response } from "express";
import { atividadeSchema, filtroInternoSchema, filtroPublicoSchema } from "../schemas/atividade";
import { idSchema } from "../schemas/comum";
import type { AtividadeService } from "../services/AtividadeService";

export class AtividadeController {
  constructor(private readonly atividades: AtividadeService) {}

  listarPublicas = async (req: Request, res: Response) => {
    const filtro = filtroPublicoSchema.parse(req.query);
    res.json(await this.atividades.listarPublicas(filtro));
  };

  buscarPublica = async (req: Request, res: Response) => {
    const { id } = idSchema.parse(req.params);
    res.json(await this.atividades.buscarPublica(id));
  };

  listar = async (req: Request, res: Response) => {
    const filtro = filtroInternoSchema.parse(req.query);
    res.json(await this.atividades.listar(filtro));
  };

  buscar = async (req: Request, res: Response) => {
    const { id } = idSchema.parse(req.params);
    res.json(await this.atividades.buscar(id));
  };

  criar = async (req: Request, res: Response) => {
    const dados = atividadeSchema.parse(req.body);
    res.status(201).json(await this.atividades.criar(dados));
  };

  atualizar = async (req: Request, res: Response) => {
    const { id } = idSchema.parse(req.params);
    const dados = atividadeSchema.parse(req.body);
    res.json(await this.atividades.atualizar(id, dados));
  };

  publicar = async (req: Request, res: Response) => {
    const { id } = idSchema.parse(req.params);
    res.json(await this.atividades.publicar(id));
  };

  cancelar = async (req: Request, res: Response) => {
    const { id } = idSchema.parse(req.params);
    res.json(await this.atividades.cancelar(id));
  };

  excluir = async (req: Request, res: Response) => {
    const { id } = idSchema.parse(req.params);
    await this.atividades.excluir(id);
    res.status(204).end();
  };
}
