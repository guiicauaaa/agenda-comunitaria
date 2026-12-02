import type { Categoria, NovoUsuario, Organizacao, Usuario } from "../domain/tipos";

export interface IUsuarioRepository {
  listar(): Promise<Usuario[]>; // ordem de nome
  buscarPorId(id: number): Promise<Usuario | null>;
  buscarPorEmail(email: string): Promise<Usuario | null>;
  criar(dados: NovoUsuario): Promise<Usuario>;
  atualizar(id: number, dados: Partial<NovoUsuario>): Promise<Usuario>;
}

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
