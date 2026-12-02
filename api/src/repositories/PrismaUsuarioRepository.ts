import type { NovoUsuario, Usuario } from "../domain/tipos";
import type { Prisma } from "../generated/prisma/client";
import type { IUsuarioRepository } from "./interfaces";

const campos = {
  id: true,
  nome: true,
  email: true,
  senhaHash: true,
  perfil: true,
  ativo: true,
  senhaProvisoria: true,
};

export class PrismaUsuarioRepository implements IUsuarioRepository {
  constructor(private readonly db: Prisma.TransactionClient) {}

  listar(): Promise<Usuario[]> {
    return this.db.usuario.findMany({ orderBy: { nome: "asc" }, select: campos });
  }

  buscarPorId(id: number): Promise<Usuario | null> {
    return this.db.usuario.findUnique({ where: { id }, select: campos });
  }

  buscarPorEmail(email: string): Promise<Usuario | null> {
    return this.db.usuario.findUnique({ where: { email }, select: campos });
  }

  criar(dados: NovoUsuario): Promise<Usuario> {
    return this.db.usuario.create({ data: dados, select: campos });
  }

  atualizar(id: number, dados: Partial<NovoUsuario>): Promise<Usuario> {
    return this.db.usuario.update({ where: { id }, data: dados, select: campos });
  }
}
