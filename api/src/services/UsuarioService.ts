import { NaoEncontradoErro, RegraDeNegocioErro } from "../domain/erros";
import type { NovoUsuario, Perfil, UsuarioSaida } from "../domain/tipos";
import type { IUsuarioRepository } from "../repositories/interfaces";
import { gerarHash, semSenha } from "../util/senha";

export type DadosNovoUsuario = { nome: string; email: string; senha: string; perfil: Perfil };
export type EdicaoUsuario = { nome: string; perfil: Perfil; ativo: boolean; senha?: string };

export class UsuarioService {
  constructor(private readonly usuarios: IUsuarioRepository) {}

  async listar(): Promise<UsuarioSaida[]> {
    const usuarios = await this.usuarios.listar();
    return usuarios.map(semSenha);
  }

  async criar(dados: DadosNovoUsuario): Promise<UsuarioSaida> {
    if (await this.usuarios.buscarPorEmail(dados.email)) {
      throw new RegraDeNegocioErro("Já existe um usuário com este e-mail.");
    }

    const usuario = await this.usuarios.criar({
      nome: dados.nome,
      email: dados.email,
      senhaHash: await gerarHash(dados.senha),
      perfil: dados.perfil,
      ativo: true,
      senhaProvisoria: true,
    });

    return semSenha(usuario);
  }

  async atualizar(id: number, dados: EdicaoUsuario, quemPede: number): Promise<UsuarioSaida> {
    const usuario = await this.usuarios.buscarPorId(id);
    if (!usuario) {
      throw new NaoEncontradoErro("Usuário não encontrado.");
    }

    // ninguém tira o próprio acesso: assim sempre sobra um administrador ativo
    if (id === quemPede && (dados.perfil !== usuario.perfil || !dados.ativo)) {
      throw new RegraDeNegocioErro("Você não pode alterar o seu próprio acesso.");
    }

    const mudancas: Partial<NovoUsuario> = {
      nome: dados.nome,
      perfil: dados.perfil,
      ativo: dados.ativo,
    };
    if (dados.senha) {
      mudancas.senhaHash = await gerarHash(dados.senha);
      mudancas.senhaProvisoria = true;
    }

    return semSenha(await this.usuarios.atualizar(id, mudancas));
  }
}
