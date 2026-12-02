// cópia dos tipos das respostas da API. as datas chegam como texto ISO em UTC

export type Perfil = "ADMIN" | "OPERADOR";
export type TipoAtividade = "OFICINA" | "EVENTO";
export type StatusAtividade = "RASCUNHO" | "PUBLICADA" | "CANCELADA";
export type StatusInscricao = "CONFIRMADA" | "ESPERA" | "CANCELADA";
export type OrigemInscricao = "SITE" | "EQUIPE";

export type Paginado<T> = {
  itens: T[];
  total: number;
  pagina: number;
  tamanho: number;
};

export type UsuarioSaida = {
  id: number;
  nome: string;
  email: string;
  perfil: Perfil;
  ativo: boolean;
  senhaProvisoria: boolean;
};

export type Categoria = { id: number; nome: string };

export type Organizacao = {
  nome: string;
  descricao: string;
  telefone: string;
  instagram: string;
  endereco: string;
};

export type EncontroSaida = { id: number; inicio: string; fim: string };

export type AtividadeSaida = {
  id: number;
  tipo: TipoAtividade;
  titulo: string;
  descricao: string;
  local: string;
  // início do primeiro encontro e fim do último
  inicio: string;
  fim: string;
  vagas: number | null;
  status: StatusAtividade;
  categorias: Categoria[];
  encontros: EncontroSaida[];
  confirmadas: number;
  espera: number;
  vagasLivres: number | null;
  encontrosRealizados: number;
  inscricoesAbertas: boolean;
  terminou: boolean;
};

export type InscricaoSaida = {
  id: number;
  atividadeId: number;
  nome: string;
  telefone: string;
  status: StatusInscricao;
  origem: OrigemInscricao;
  criadaEm: string;
  promovidaEm: string | null;
  presencas: number;
};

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
    inicio: string;
    fim: string;
    status: StatusAtividade;
    encontros: EncontroSaida[];
  };
};

export type Chamada = {
  encontro: EncontroSaida;
  pessoas: { inscricaoId: number; nome: string; presente: boolean }[];
};

export type LinhaRelatorio = {
  atividadeId: number;
  titulo: string;
  tipo: TipoAtividade;
  inicio: string;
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
