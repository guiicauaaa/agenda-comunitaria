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

  validarToken(token: string): Sessao {
    try {
      const dados = jwt.verify(token, this.segredo) as Sessao;
      return { id: dados.id, perfil: dados.perfil };
    } catch {
      throw new NaoAutenticadoErro("Faça login para continuar.");
    }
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
}
