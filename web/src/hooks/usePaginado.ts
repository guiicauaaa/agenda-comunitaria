import type { Paginado } from "../api/tipos";
import { useDados } from "./useDados";

export type Filtros = Record<string, string | number | undefined>;

// lista paginada de qualquer rota da API. os filtros vazios ficam fora da consulta
export function usePaginado<T>(caminho: string, filtros: Filtros) {
  const consulta = new URLSearchParams();
  for (const [nome, valor] of Object.entries(filtros)) {
    if (valor !== undefined && valor !== "") consulta.set(nome, String(valor));
  }

  const { dados, carregando, erro, recarregar } = useDados<Paginado<T>>(`${caminho}?${consulta}`);

  return {
    itens: dados?.itens ?? [],
    total: dados?.total ?? 0,
    paginas: dados ? Math.ceil(dados.total / dados.tamanho) : 0,
    carregando,
    erro,
    recarregar,
  };
}
