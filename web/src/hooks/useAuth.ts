import { useContext } from "react";
import { AuthContext } from "../auth/AuthContext";
import type { Autenticacao } from "../auth/AuthContext";

export function useAuth(): Autenticacao {
  const autenticacao = useContext(AuthContext);
  if (!autenticacao) {
    throw new Error("useAuth precisa estar dentro de AuthProvider.");
  }
  return autenticacao;
}
