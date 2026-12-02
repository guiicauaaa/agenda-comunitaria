import { createContext } from "react";
import type { UsuarioSaida } from "../api/tipos";

export type Autenticacao = {
  usuario: UsuarioSaida | null;
  entrar: (email: string, senha: string) => Promise<UsuarioSaida>;
  sair: () => void;
  atualizarUsuario: (usuario: UsuarioSaida) => void;
};

export const AuthContext = createContext<Autenticacao | null>(null);
