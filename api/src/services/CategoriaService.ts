import { NaoEncontradoErro, RegraDeNegocioErro } from "../domain/erros";
import type { Categoria } from "../domain/tipos";
import type { ICategoriaRepository } from "../repositories/interfaces";

export class CategoriaService {
  constructor(private readonly categorias: ICategoriaRepository) {}

  listar(): Promise<Categoria[]> {
    return this.categorias.listar();
  }

  async criar(nome: string): Promise<Categoria> {
    if (await this.categorias.buscarPorNome(nome)) {
      throw new RegraDeNegocioErro("Já existe uma categoria com este nome.");
    }
    return this.categorias.criar(nome);
  }

  async excluir(id: number): Promise<void> {
    const [categoria] = await this.categorias.buscarPorIds([id]);
    if (!categoria) {
      throw new NaoEncontradoErro("Categoria não encontrada.");
    }
    await this.categorias.excluir(id);
  }
}
