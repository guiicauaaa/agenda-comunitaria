export type Perfil = "ADMIN" | "OPERADOR";

export type Usuario = {
  id: number;
  nome: string;
  email: string;
  senhaHash: string;
  perfil: Perfil;
  ativo: boolean;
  senhaProvisoria: boolean;
};
export type NovoUsuario = Omit<Usuario, "id">;
export type UsuarioSaida = Omit<Usuario, "senhaHash">;

// o que vai no token e em req.usuario
export type Sessao = { id: number; perfil: Perfil };

export type Categoria = { id: number; nome: string };

export type Organizacao = {
  nome: string;
  descricao: string;
  telefone: string;
  instagram: string;
  endereco: string;
};
