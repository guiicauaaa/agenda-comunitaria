import type { Categoria } from "../../src/domain/tipos";
import type { ICategoriaRepository } from "../../src/repositories/interfaces";

export class CategoriaRepositoryFake implements ICategoriaRepository {
  private categorias: Categoria[] = [];
  private proximoId = 1;

  async listar(): Promise<Categoria[]> {
    return [...this.categorias].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  }

  async buscarPorIds(ids: number[]): Promise<Categoria[]> {
    return this.categorias.filter((categoria) => ids.includes(categoria.id));
  }

  async buscarPorNome(nome: string): Promise<Categoria | null> {
    const procurado = nome.toLowerCase();
    return this.categorias.find((categoria) => categoria.nome.toLowerCase() === procurado) ?? null;
  }

  async criar(nome: string): Promise<Categoria> {
    const categoria = { id: this.proximoId++, nome };
    this.categorias.push(categoria);
    return categoria;
  }

  async excluir(id: number): Promise<void> {
    this.categorias = this.categorias.filter((categoria) => categoria.id !== id);
  }
}
