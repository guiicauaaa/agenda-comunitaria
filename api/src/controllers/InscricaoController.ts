import type { Request, Response } from "express";
import { idSchema } from "../schemas/comum";
import {
  codigoSchema,
  filtroInscricoesSchema,
  inscricaoEquipeSchema,
  inscricaoSiteSchema,
} from "../schemas/inscricao";
import type { InscricaoService } from "../services/InscricaoService";

export class InscricaoController {
  constructor(private readonly inscricoes: InscricaoService) {}

  inscreverPeloSite = async (req: Request, res: Response) => {
    const { id } = idSchema.parse(req.params);
    const dados = inscricaoSiteSchema.parse(req.body);
    res.status(201).json(await this.inscricoes.inscreverPeloSite(id, dados));
  };

  buscarPorCodigo = async (req: Request, res: Response) => {
    const { codigo } = codigoSchema.parse(req.params);
    res.json(await this.inscricoes.buscarPorCodigo(codigo));
  };

  cancelarPorCodigo = async (req: Request, res: Response) => {
    const { codigo } = codigoSchema.parse(req.params);
    res.json(await this.inscricoes.cancelarPorCodigo(codigo));
  };

  listar = async (req: Request, res: Response) => {
    const { id } = idSchema.parse(req.params);
    const filtro = filtroInscricoesSchema.parse(req.query);
    res.json(await this.inscricoes.listar(id, filtro));
  };

  inscreverPelaEquipe = async (req: Request, res: Response) => {
    const { id } = idSchema.parse(req.params);
    const dados = inscricaoEquipeSchema.parse(req.body);
    res.status(201).json(await this.inscricoes.inscreverPelaEquipe(id, dados));
  };

  cancelar = async (req: Request, res: Response) => {
    const { id } = idSchema.parse(req.params);
    res.json(await this.inscricoes.cancelar(id));
  };

  apagar = async (req: Request, res: Response) => {
    const { id } = idSchema.parse(req.params);
    await this.inscricoes.apagar(id);
    res.status(204).end();
  };
}
