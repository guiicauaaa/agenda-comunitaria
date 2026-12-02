import { useState } from "react";
import type { ReactNode } from "react";
import { api, CHAVE_TOKEN, CHAVE_USUARIO } from "../api/cliente";
import type { UsuarioSaida } from "../api/tipos";
import { AuthContext } from "./AuthContext";

type Props = { children: ReactNode };

function lerUsuarioGuardado(): UsuarioSaida | null {
  try {
    const guardado = localStorage.getItem(CHAVE_USUARIO);
    return guardado ? (JSON.parse(guardado) as UsuarioSaida) : null;
  } catch {
    return null;
  }
}

// a sessão fica no localStorage: quem recarrega a página continua logado até o token vencer
export function AuthProvider({ children }: Props) {
  const [usuario, setUsuario] = useState(lerUsuarioGuardado);

  async function entrar(email: string, senha: string): Promise<UsuarioSaida> {
    const resposta = await api.post<{ token: string; usuario: UsuarioSaida }>("/auth/login", {
      email,
      senha,
    });
    localStorage.setItem(CHAVE_TOKEN, resposta.token);
    atualizarUsuario(resposta.usuario);
    return resposta.usuario;
  }

  // sem usuário, a RotaProtegida manda de volta para a tela de login
  function sair() {
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_USUARIO);
    setUsuario(null);
  }

  function atualizarUsuario(novo: UsuarioSaida) {
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(novo));
    setUsuario(novo);
  }

  return <AuthContext value={{ usuario, entrar, sair, atualizarUsuario }}>{children}</AuthContext>;
}
