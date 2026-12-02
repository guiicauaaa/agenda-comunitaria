import jwt from "jsonwebtoken";
import { NaoAutenticadoErro, RegraDeNegocioErro } from "../domain/erros";
import type { Sessao, UsuarioSaida } from "../domain/tipos";
import type { IUsuarioRepository } from "../repositories/interfaces";
import { conferirSenha, gerarHash, semSenha } from "../util/senha";

const VALIDADE_DO_TOKEN = "8h";

export class AuthService {
  constructor(
    private readonly usuarios: IUsuarioRepository,
    private readonly segredo: string,
  ) {}

  async entrar(email: string, senha: string): Promise<{ token: string; usuario: UsuarioSaida }> {
    const usuario = await this.usuarios.buscarPorEmail(email);

    // a resposta é a mesma para e-mail desconhecido, senha errada e usuário inativo
    if (!usuario || !usuario.ativo || !(await conferirSenha(senha, usuario.senhaHash))) {
      throw new NaoAutenticadoErro("E-mail ou senha incorretos.");
    }

    const sessao: Sessao = { id: usuario.id, perfil: usuario.perfil };
    const token = jwt.sign(sessao, this.segredo, { expiresIn: VALIDADE_DO_TOKEN });

    return { token, usuario: semSenha(usuario) };
  }

  async validarToken(token: string): Promise<Sessao> {
    const { id } = this.lerToken(token);

    // o cadastro vale mais que o token: quem foi desativado ou mudou de perfil
    // não espera o token vencer
    const usuario = await this.usuarios.buscarPorId(id);
    if (!usuario || !usuario.ativo) {
      throw new NaoAutenticadoErro("Faça login para continuar.");
    }
    return { id: usuario.id, perfil: usuario.perfil };
  }

  async trocarSenha(usuarioId: number, senhaAtual: string, novaSenha: string): Promise<void> {
    const usuario = await this.usuarios.buscarPorId(usuarioId);
    if (!usuario) {
      throw new NaoAutenticadoErro("Faça login para continuar.");
    }
    if (!(await conferirSenha(senhaAtual, usuario.senhaHash))) {
      throw new RegraDeNegocioErro("A senha atual não confere.");
    }
    if (senhaAtual === novaSenha) {
      throw new RegraDeNegocioErro("Escolha uma senha diferente da atual.");
    }

    await this.usuarios.atualizar(usuarioId, {
      senhaHash: await gerarHash(novaSenha),
      senhaProvisoria: false,
    });
  }

  private lerToken(token: string): Sessao {
    try {
      return jwt.verify(token, this.segredo) as Sessao;
    } catch {
      throw new NaoAutenticadoErro("Faça login para continuar.");
    }
  }
}
