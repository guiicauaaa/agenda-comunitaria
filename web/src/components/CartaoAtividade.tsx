import { Link } from "react-router";
import type { AtividadeSaida } from "../api/tipos";
import { quandoAcontece, textoDasVagas } from "../util/formato";
import { Selo } from "./Selo";

type Props = { atividade: AtividadeSaida };

// cartão da agenda. o cartão inteiro é o link para a página da atividade
export function CartaoAtividade({ atividade }: Props) {
  return (
    <Link
      to={`/atividades/${atividade.id}`}
      className="card h-100 text-decoration-none cartao-atividade"
    >
      <div className="card-body">
        <div className="mb-2">
          <Selo valor={atividade.tipo} />
        </div>
        <h2 className="h5 card-title">{atividade.titulo}</h2>
        <p className="card-text mb-1">{quandoAcontece(atividade)}</p>
        <p className="card-text mb-2">{atividade.local}</p>
        {atividade.categorias.length > 0 && (
          <p className="card-text small mb-2">
            {atividade.categorias.map((categoria) => categoria.nome).join(", ")}
          </p>
        )}
        <p className="card-text fw-semibold text-primary mb-0">{textoDasVagas(atividade)}</p>
      </div>
    </Link>
  );
}
