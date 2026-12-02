import type { Atividade } from "../domain/Atividade";
import type {
  Categoria,
  Inscricao,
  NovaAtividade,
  NovaInscricao,
  NovoUsuario,
  Organizacao,
  Paginado,
  ResumoInscricoes,
  StatusAtividade,
  StatusInscricao,
  Usuario,
} from "../domain/tipos";

export interface IUsuarioRepository {
  listar(): Promise<Usuario[]>; // ordem de nome
  buscarPorId(id: number): Promise<Usuario | null>;
  buscarPorEmail(email: string): Promise<Usuario | null>;
  criar(dados: NovoUsuario): Promise<Usuario>;
  atualizar(id: number, dados: Partial<NovoUsuario>): Promise<Usuario>;
}

export interface ICategoriaRepository {
  listar(): Promise<Categoria[]>; // ordem de nome
  buscarPorIds(ids: number[]): Promise<Categoria[]>;
  buscarPorNome(nome: string): Promise<Categoria | null>; // sem diferenciar maiúsculas
  criar(nome: string): Promise<Categoria>;
  excluir(id: number): Promise<void>;
}

export interface IOrganizacaoRepository {
  buscar(): Promise<Organizacao>;
  salvar(dados: Organizacao): Promise<Organizacao>;
}

export type FiltroAtividades = {
  busca?: string;
  categoriaId?: number;
  status?: StatusAtividade;
  terminaDepoisDe?: Date; // fim > data
  terminaAte?: Date; // fim <= data
  ordem: "asc" | "desc"; // por inicio, depois id
  pagina: number;
  tamanho: number;
};

export interface IAtividadeRepository {
  listar(filtro: FiltroAtividades): Promise<Paginado<Atividade>>;
  // atividades que acontecem entre de e ate, mesmo que tenham começado antes.
  // sem rascunho, em ordem de inicio
  listarDoPeriodo(de: Date, ate: Date): Promise<Atividade[]>;
  buscarPorId(id: number): Promise<Atividade | null>;
  // trava a linha até o fim da transação
  travar(id: number): Promise<Atividade | null>;
  criar(dados: NovaAtividade): Promise<Atividade>;
  // troca as categorias e os encontros pelos enviados
  atualizar(id: number, dados: NovaAtividade): Promise<Atividade>;
  mudarStatus(id: number, status: StatusAtividade): Promise<Atividade>;
  excluir(id: number): Promise<void>;
}

export type FiltroInscricoes = {
  busca?: string; // nome ou telefone
  status?: StatusInscricao;
  pagina: number;
  tamanho: number;
};

export interface IInscricaoRepository {
  listar(atividadeId: number, filtro: FiltroInscricoes): Promise<Paginado<Inscricao>>; // ordem de id
  listarConfirmadas(atividadeIds: number[]): Promise<Inscricao[]>; // ordem de nome
  buscarPorId(id: number): Promise<Inscricao | null>;
  buscarPorCodigo(codigo: string): Promise<Inscricao | null>;
  // mesma atividade, mesmo telefone e mesmo nome sem acento, fora as canceladas
  buscarAtiva(atividadeId: number, telefone: string, nome: string): Promise<Inscricao | null>;
  contar(atividadeId: number, status?: StatusInscricao): Promise<number>;
  posicaoNaEspera(inscricao: Inscricao): Promise<number>;
  // as mais antigas da lista de espera, em ordem de chegada
  proximasDaEspera(atividadeId: number, quantidade: number): Promise<Inscricao[]>;
  criar(dados: NovaInscricao): Promise<Inscricao>;
  atualizar(
    id: number,
    dados: Partial<Pick<Inscricao, "status" | "promovidaEm">>,
  ): Promise<Inscricao>;
  excluir(id: number): Promise<void>;
  // um item para cada id pedido, com zeros quando não há inscrição
  resumir(atividadeIds: number[]): Promise<ResumoInscricoes[]>;
}

export interface IPresencaRepository {
  marcar(inscricaoId: number, encontroId: number): Promise<void>;
  desmarcar(inscricaoId: number, encontroId: number): Promise<void>;
  // ids das inscrições presentes no encontro
  listarDoEncontro(encontroId: number): Promise<number[]>;
  // quantas presenças cada inscrição tem. quem não tem nenhuma fica fora do mapa
  contarPorInscricao(inscricaoIds: number[]): Promise<Map<number, number>>;
  existeNosEncontros(encontroIds: number[]): Promise<boolean>;
}

// repositórios que usam a mesma conexão da transação
export type Repos = {
  atividades: IAtividadeRepository;
  inscricoes: IInscricaoRepository;
  presencas: IPresencaRepository;
};

export interface ITransacao {
  executar<T>(acao: (repos: Repos) => Promise<T>): Promise<T>;
}
