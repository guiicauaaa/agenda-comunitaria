import type { DadosAtividade } from "./Atividade";

export type Perfil = "ADMIN" | "OPERADOR";
export type TipoAtividade = "OFICINA" | "EVENTO";
export type StatusAtividade = "RASCUNHO" | "PUBLICADA" | "CANCELADA";
export type StatusInscricao = "CONFIRMADA" | "ESPERA" | "CANCELADA";
export type OrigemInscricao = "SITE" | "EQUIPE";

// formato de toda listagem com busca e paginação
export type Paginado<T> = { itens: T[]; total: number; pagina: number; tamanho: number };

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

export type Encontro = { id: number; inicio: Date; fim: Date };

// ao salvar a atividade, o encontro que já existe vem com id e o novo vem sem
export type NovoEncontro = { id?: number; inicio: Date; fim: Date };

export type NovaAtividade = {
  tipo: TipoAtividade;
  titulo: string;
  descricao: string;
  local: string;
  vagas: number | null;
  categoriaIds: number[];
  encontros: NovoEncontro[];
};

export type AtividadeSaida = DadosAtividade & {
  tipo: TipoAtividade;
  vagas: number | null;
  confirmadas: number;
  espera: number;
  vagasLivres: number | null;
  encontrosRealizados: number;
  inscricoesAbertas: boolean;
  terminou: boolean;
};

export type Inscricao = {
  id: number;
  codigo: string;
  atividadeId: number;
  nome: string;
  telefone: string;
  status: StatusInscricao;
  origem: OrigemInscricao;
  criadaEm: Date;
  promovidaEm: Date | null;
};

export type NovaInscricao = Pick<
  Inscricao,
  "atividadeId" | "codigo" | "nome" | "telefone" | "status" | "origem"
>;

// a resposta interna não leva o código e leva o número de presenças
export type InscricaoSaida = Omit<Inscricao, "codigo"> & { presencas: number };

export type InscricaoPublica = {
  codigo: string;
  nome: string;
  status: StatusInscricao;
  posicaoNaEspera: number | null;
  podeCancelar: boolean;
  atividade: {
    id: number;
    titulo: string;
    local: string;
    inicio: Date;
    fim: Date;
    status: StatusAtividade;
    encontros: Encontro[];
  };
};

export type Chamada = {
  encontro: Encontro;
  pessoas: { inscricaoId: number; nome: string; presente: boolean }[];
};

export type ResumoInscricoes = {
  atividadeId: number;
  confirmadas: number;
  espera: number;
  canceladas: number;
  peloSite: number;
  pelaEquipe: number;
};

export type LinhaRelatorio = {
  atividadeId: number;
  titulo: string;
  tipo: TipoAtividade;
  inicio: Date;
  status: StatusAtividade;
  vagas: number | null;
  confirmadas: number;
  espera: number;
  canceladas: number;
  encontros: number;
  encontrosRealizados: number;
  presencas: number;
  mediaPresentes: number | null;
  concluintes: number;
};

export type RelatorioParticipacao = {
  atividades: LinhaRelatorio[];
  totais: {
    atividades: number;
    inscricoes: number;
    peloSite: number;
    pelaEquipe: number;
    confirmadas: number;
    concluintes: number;
  };
};
