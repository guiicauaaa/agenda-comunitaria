import { Link, useLocation } from "react-router";
import type { AtividadeSaida } from "../../api/tipos";
import { Alerta } from "../../components/Alerta";
import { BarraBusca } from "../../components/BarraBusca";
import { Carregando } from "../../components/Carregando";
import { ErroDeBusca } from "../../components/ErroDeBusca";
import { Paginacao } from "../../components/Paginacao";
import { Selo } from "../../components/Selo";
import { useAuth } from "../../hooks/useAuth";
import { useFiltros } from "../../hooks/useFiltros";
import { usePaginado } from "../../hooks/usePaginado";
import { plural, quandoAcontece } from "../../util/formato";

export function Atividades() {
  const { usuario } = useAuth();
  const { state } = useLocation();
  const aviso = (state as { aviso?: string } | null)?.aviso;

  const { valor, filtrar, pagina, irParaPagina } = useFiltros();
  const busca = valor("busca");
  const quando = valor("quando") || "proximas";
  const status = valor("status");

  const { itens, paginas, carregando, erro, recarregar } = usePaginado<AtividadeSaida>(
    "/atividades",
    { busca, quando, status, pagina, tamanho: 10 },
  );

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Atividades</h1>
        {usuario?.perfil === "ADMIN" && (
          <Link className="btn btn-primary" to="/painel/atividades/nova">
            Nova atividade
          </Link>
        )}
      </div>

      {aviso && <Alerta tipo="success">{aviso}</Alerta>}

      <div className="row g-2 mb-3">
        <div className="col-md-6">
          <BarraBusca
            key={busca}
            valor={busca}
            rotulo="Buscar atividade"
            aoBuscar={(texto) => filtrar("busca", texto)}
          />
        </div>
        <div className="col-6 col-md-3">
          <select
            className="form-select"
            aria-label="Período"
            value={quando}
            onChange={(evento) => filtrar("quando", evento.target.value)}
          >
            <option value="proximas">Próximas</option>
            <option value="passadas">Passadas</option>
            <option value="todas">Todas</option>
          </select>
        </div>
        <div className="col-6 col-md-3">
          <select
            className="form-select"
            aria-label="Situação"
            value={status}
            onChange={(evento) => filtrar("status", evento.target.value)}
          >
            <option value="">Todas as situações</option>
            <option value="RASCUNHO">Rascunho</option>
            <option value="PUBLICADA">Publicada</option>
            <option value="CANCELADA">Cancelada</option>
          </select>
        </div>
      </div>

      {erro && <ErroDeBusca mensagem={erro} aoTentarDeNovo={recarregar} />}
      {carregando && <Carregando />}
      {!carregando && !erro && itens.length === 0 && <p>Nenhuma atividade encontrada.</p>}

      {!carregando && (
        <div className="list-group">
          {itens.map((atividade) => (
            <Link
              key={atividade.id}
              to={`/painel/atividades/${atividade.id}`}
              className="list-group-item list-group-item-action"
            >
              <div className="d-flex flex-wrap align-items-center gap-2">
                <span className="fw-semibold">{atividade.titulo}</span>
                <Selo valor={atividade.status} />
                <Selo valor={atividade.tipo} />
              </div>
              <div className="small">{quandoAcontece(atividade)}</div>
              <div className="small">{numerosDa(atividade)}</div>
            </Link>
          ))}
        </div>
      )}

      <Paginacao pagina={pagina} paginas={paginas} aoMudar={irParaPagina} />
    </>
  );
}

function numerosDa(atividade: AtividadeSaida): string {
  if (atividade.vagas === null) {
    return plural(atividade.confirmadas, "inscrito", "inscritos");
  }
  return `${atividade.confirmadas} de ${plural(atividade.vagas, "vaga", "vagas")}, ${atividade.espera} em espera`;
}
