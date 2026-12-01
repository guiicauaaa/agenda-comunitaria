// cópia dos tipos das respostas da API

export type Paginado<T> = {
  itens: T[];
  total: number;
  pagina: number;
  tamanho: number;
};

export type Categoria = { id: number; nome: string };

export type Organizacao = {
  nome: string;
  descricao: string;
  telefone: string;
  instagram: string;
  endereco: string;
};
