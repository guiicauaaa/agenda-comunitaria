import type { NovoUsuario, Usuario } from "../../src/domain/tipos";
import type { IUsuarioRepository } from "../../src/repositories/interfaces";

export class UsuarioRepositoryFake implements IUsuarioRepository {
  private usuarios: Usuario[] = [];
  private proximoId = 1;

  async listar(): Promise<Usuario[]> {
    return [...this.usuarios].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  }

  async buscarPorId(id: number): Promise<Usuario | null> {
    return this.usuarios.find((usuario) => usuario.id === id) ?? null;
  }

  async buscarPorEmail(email: string): Promise<Usuario | null> {
    return this.usuarios.find((usuario) => usuario.email === email) ?? null;
  }

  async criar(dados: NovoUsuario): Promise<Usuario> {
    const usuario = { id: this.proximoId++, ...dados };
    this.usuarios.push(usuario);
    return usuario;
  }

  async atualizar(id: number, dados: Partial<NovoUsuario>): Promise<Usuario> {
    const posicao = this.usuarios.findIndex((usuario) => usuario.id === id);
    this.usuarios[posicao] = { ...this.usuarios[posicao], ...dados };
    return this.usuarios[posicao];
  }
}
