import type { Organizacao } from "../domain/tipos";
import type { IOrganizacaoRepository } from "../repositories/interfaces";

export class OrganizacaoService {
  constructor(private readonly organizacao: IOrganizacaoRepository) {}

  buscar(): Promise<Organizacao> {
    return this.organizacao.buscar();
  }

  salvar(dados: Organizacao): Promise<Organizacao> {
    return this.organizacao.salvar(dados);
  }
}
