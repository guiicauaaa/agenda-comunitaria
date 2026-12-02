import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { api, ErroApi } from "../../api/cliente";
import type { AtividadeSaida, Chamada as ListaDeChamada } from "../../api/tipos";
import { Alerta } from "../../components/Alerta";
import { Carregando } from "../../components/Carregando";
import { ErroDeBusca } from "../../components/ErroDeBusca";
import { useDados } from "../../hooks/useDados";
import { encontroDaVez, formatarEncontro } from "../../util/formato";

export function Chamada() {
  const { id } = useParams();
  const [parametros, setParametros] = useSearchParams();
  const { dados: atividade, erro, recarregar } = useDados<AtividadeSaida>(`/atividades/${id}`);

  if (erro) return <ErroDeBusca mensagem={erro} aoTentarDeNovo={recarregar} />;
  if (!atividade) return <Carregando />;

  // sem escolha no endereço, a tela abre no encontro de hoje ou no próximo
  const escolhido = Number(parametros.get("encontro")) || encontroDaVez(atividade).encontro.id;

  return (
    <div className="col-lg-8">
      <p className="mb-2">
        <Link to={`/painel/atividades/${id}`}>{atividade.titulo}</Link>
      </p>
      <h1 className="h3">Chamada</h1>

      {atividade.encontros.length > 1 && (
        <div className="mb-3">
          <label htmlFor="encontro" className="form-label">
            Encontro
          </label>
          <select
            id="encontro"
            className="form-select"
            value={escolhido}
            onChange={(evento) => setParametros({ encontro: evento.target.value })}
          >
            {atividade.encontros.map((encontro, posicao) => (
              <option key={encontro.id} value={encontro.id}>
                {posicao + 1}º: {formatarEncontro(encontro)}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* a key recomeça a lista quando o encontro muda */}
      <Lista key={escolhido} atividadeId={atividade.id} encontroId={escolhido} />
    </div>
  );
}

type Props = { atividadeId: number; encontroId: number };

function Lista({ atividadeId, encontroId }: Props) {
  const { dados, erro, recarregar } = useDados<ListaDeChamada>(
    `/atividades/${atividadeId}/encontros/${encontroId}/chamada`,
  );
  // o que a pessoa já marcou nesta tela vale sobre o que veio da API
  const [marcadas, setMarcadas] = useState<Record<number, boolean>>({});
  const [salvando, setSalvando] = useState<number[]>([]);
  const [falha, setFalha] = useState<string | null>(null);

  if (erro) return <ErroDeBusca mensagem={erro} aoTentarDeNovo={recarregar} />;
  if (!dados) return <Carregando />;

  const pessoas = dados.pessoas.map((pessoa) => ({
    ...pessoa,
    presente: marcadas[pessoa.inscricaoId] ?? pessoa.presente,
  }));
  const presentes = pessoas.filter((pessoa) => pessoa.presente).length;

  // o toque salva na hora, sem botão de salvar
  async function alternar(inscricaoId: number, presente: boolean) {
    setFalha(null);
    setSalvando((atuais) => [...atuais, inscricaoId]);
    try {
      await api.patch(`/inscricoes/${inscricaoId}/presenca`, { encontroId, presente });
      setMarcadas((atuais) => ({ ...atuais, [inscricaoId]: presente }));
    } catch (problema) {
      setFalha(problema instanceof ErroApi ? problema.message : "Algo deu errado. Tente de novo.");
    } finally {
      setSalvando((atuais) => atuais.filter((atual) => atual !== inscricaoId));
    }
  }

  if (pessoas.length === 0) {
    return <p>Nenhuma inscrição confirmada nesta atividade.</p>;
  }

  return (
    <>
      <p className="fs-5 fw-semibold" aria-live="polite">
        {presentes} de {pessoas.length} presentes
      </p>
      {falha && <Alerta tipo="danger">{falha}</Alerta>}

      <ul className="list-group">
        {pessoas.map((pessoa) => (
          <li
            key={pessoa.inscricaoId}
            className="list-group-item d-flex flex-column flex-md-row align-items-md-center gap-2"
          >
            <span className="fs-5 flex-grow-1">{pessoa.nome}</span>
            <button
              type="button"
              className={`btn botao-de-presenca ${pessoa.presente ? "btn-success" : "btn-outline-secondary"}`}
              aria-pressed={pessoa.presente}
              disabled={salvando.includes(pessoa.inscricaoId)}
              onClick={() => alternar(pessoa.inscricaoId, !pessoa.presente)}
            >
              {pessoa.presente ? "Presente" : "Marcar presença"}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
