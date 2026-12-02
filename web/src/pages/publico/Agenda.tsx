import type { AtividadeSaida, Categoria, Organizacao } from "../../api/tipos";
import { BarraBusca } from "../../components/BarraBusca";
import { Carregando } from "../../components/Carregando";
import { CartaoAtividade } from "../../components/CartaoAtividade";
import { ErroDeBusca } from "../../components/ErroDeBusca";
import { Paginacao } from "../../components/Paginacao";
import { useDados } from "../../hooks/useDados";
import { useFiltros } from "../../hooks/useFiltros";
import { usePaginado } from "../../hooks/usePaginado";

export function Agenda() {
  const { valor, filtrar, pagina, irParaPagina } = useFiltros();
  const busca = valor("busca");
  const categoriaId = valor("categoriaId");

  const { dados: organizacao } = useDados<Organizacao>("/publico/organizacao");
  const { dados: categorias } = useDados<Categoria[]>("/publico/categorias");
  const { itens, paginas, carregando, erro, recarregar } = usePaginado<AtividadeSaida>(
    "/publico/atividades",
    { busca, categoriaId, pagina, tamanho: 9 },
  );

  const filtrando = busca !== "" || categoriaId !== "";

  return (
    <>
      <h1 className="h3">Agenda</h1>
      {organizacao?.descricao && <p className="lead">{organizacao.descricao}</p>}

      <div className="row g-2 mb-4">
        <div className="col-md-8">
          <BarraBusca
            key={busca}
            valor={busca}
            rotulo="Buscar atividade"
            aoBuscar={(texto) => filtrar("busca", texto)}
          />
        </div>
        <div className="col-md-4">
          <select
            className="form-select"
            aria-label="Filtrar por categoria"
            value={categoriaId}
            onChange={(evento) => filtrar("categoriaId", evento.target.value)}
          >
            <option value="">Todas as categorias</option>
            {categorias?.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      {erro && <ErroDeBusca mensagem={erro} aoTentarDeNovo={recarregar} />}
      {carregando && <Carregando />}

      {!carregando && !erro && itens.length === 0 && (
        <p>
          {filtrando ? "Nenhuma atividade encontrada." : "Nenhuma atividade aberta no momento."}
        </p>
      )}

      {!carregando && (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
          {itens.map((atividade) => (
            <div key={atividade.id} className="col">
              <CartaoAtividade atividade={atividade} />
            </div>
          ))}
        </div>
      )}

      <Paginacao pagina={pagina} paginas={paginas} aoMudar={irParaPagina} />
    </>
  );
}
