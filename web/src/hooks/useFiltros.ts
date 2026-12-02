import { useSearchParams } from "react-router";

// busca, filtros e página de uma listagem ficam no endereço (?busca=violao&pagina=2).
// assim o botão de voltar do navegador devolve a lista como estava
export function useFiltros() {
  const [parametros, setParametros] = useSearchParams();

  function valor(nome: string): string {
    return parametros.get(nome) ?? "";
  }

  // mudar a busca ou um filtro volta para a primeira página
  function filtrar(nome: string, novoValor: string) {
    const novos = new URLSearchParams(parametros);
    if (novoValor) novos.set(nome, novoValor);
    else novos.delete(nome);
    novos.delete("pagina");
    setParametros(novos);
  }

  function irParaPagina(pagina: number) {
    const novos = new URLSearchParams(parametros);
    novos.set("pagina", String(pagina));
    setParametros(novos);
  }

  return { valor, filtrar, pagina: Number(parametros.get("pagina")) || 1, irParaPagina };
}
