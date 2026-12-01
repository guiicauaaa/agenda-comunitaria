import type { Categoria, Organizacao } from "../domain/tipos";

export interface ICategoriaRepository {
  listar(): Promise<Categoria[]>; // ordem de nome
  buscarPorIds(ids: number[]): Promise<Categoria[]>;
  buscarPorNome(nome: string): Promise<Categoria | null>; // sem diferenciar maiúsculas
  criar(nome: string): Promise<Categoria>;
  excluir(id: number): Promise<void>;
}

export interface IOrganizacaoRepository {
  buscar(): Promise<Organizacao>;
  salvar(dados: Organizacao): Promise<Organizacao>;
}
