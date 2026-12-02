import bcrypt from "bcryptjs";
import type { Usuario, UsuarioSaida } from "../domain/tipos";

const CUSTO = 10;

export function gerarHash(senha: string): Promise<string> {
  return bcrypt.hash(senha, CUSTO);
}

export function conferirSenha(senha: string, hash: string): Promise<boolean> {
  return bcrypt.compare(senha, hash);
}

// o hash nunca sai da API
export function semSenha(usuario: Usuario): UsuarioSaida {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    perfil: usuario.perfil,
    ativo: usuario.ativo,
    senhaProvisoria: usuario.senhaProvisoria,
  };
}
