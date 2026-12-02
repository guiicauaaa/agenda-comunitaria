import { useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { api, ErroApi } from "../../api/cliente";
import type { InscricaoPublica } from "../../api/tipos";
import { Alerta } from "../../components/Alerta";
import { Carregando } from "../../components/Carregando";
import { ErroDeBusca } from "../../components/ErroDeBusca";
import { useDados } from "../../hooks/useDados";
import { formatarEncontro } from "../../util/formato";

// comprovante da inscrição. quem tem o endereço desta página consulta e cancela, sem login
export function MinhaInscricao() {
  const { codigo } = useParams();
  const { state } = useLocation();
  const acabouDeSeInscrever = (state as { nova?: boolean } | null)?.nova === true;

  const {
    dados: inscricao,
    erro,
    recarregar,
  } = useDados<InscricaoPublica>(`/publico/inscricoes/${codigo}`);
  const [aviso, setAviso] = useState<string | null>(null);
  const [falha, setFalha] = useState<string | null>(null);

  if (erro) {
    return (
      <>
        <ErroDeBusca mensagem={erro} aoTentarDeNovo={recarregar} />
        <Link to="/">Ver a agenda</Link>
      </>
    );
  }
  if (!inscricao) return <Carregando />;

  const endereco = window.location.href;
  const { atividade } = inscricao;

  async function copiarEndereco() {
    try {
      await navigator.clipboard.writeText(endereco);
      setAviso("Endereço copiado.");
    } catch {
      // fora de https o navegador não deixa copiar
      setAviso("Não deu para copiar. Copie o endereço que está na barra do navegador.");
    }
  }

  async function cancelar() {
    if (!window.confirm("Cancelar esta inscrição?")) return;
    setFalha(null);
    try {
      await api.post(`/publico/inscricoes/${codigo}/cancelar`);
      setAviso(null);
      recarregar();
    } catch (problema) {
      setFalha(problema instanceof ErroApi ? problema.message : "Algo deu errado. Tente de novo.");
    }
  }

  return (
    <article className="col-lg-8 mx-auto">
      <h1 className="h3">Minha inscrição</h1>

      <Situacao inscricao={inscricao} nova={acabouDeSeInscrever} />
      {atividade.status === "CANCELADA" && (
        <Alerta tipo="warning">Esta atividade foi cancelada.</Alerta>
      )}
      {aviso && <Alerta tipo="success">{aviso}</Alerta>}
      {falha && <Alerta tipo="danger">{falha}</Alerta>}

      <dl>
        <dt>Nome</dt>
        <dd>{inscricao.nome}</dd>
        <dt>Atividade</dt>
        <dd>
          <Link to={`/atividades/${atividade.id}`}>{atividade.titulo}</Link>
        </dd>
        <dt>{atividade.encontros.length > 1 ? "Encontros" : "Quando"}</dt>
        {atividade.encontros.map((encontro) => (
          <dd key={encontro.id} className="mb-1">
            {formatarEncontro(encontro)}
          </dd>
        ))}
        <dt className="mt-2">Onde</dt>
        <dd>{atividade.local}</dd>
      </dl>

      <p>Guarde este endereço. É por ele que você consulta ou cancela a inscrição.</p>

      <div className="d-grid gap-2 d-md-flex">
        <button type="button" className="btn btn-outline-primary" onClick={copiarEndereco}>
          Copiar endereço
        </button>
        <a
          className="btn btn-outline-primary"
          href={`https://wa.me/?text=${encodeURIComponent(
            `Minha inscrição em ${atividade.titulo}: ${endereco}`,
          )}`}
          target="_blank"
          rel="noreferrer"
        >
          Guardar no meu WhatsApp
        </a>
        {inscricao.podeCancelar && (
          <button type="button" className="btn btn-outline-danger" onClick={cancelar}>
            Cancelar inscrição
          </button>
        )}
      </div>
    </article>
  );
}

type PropsDaSituacao = { inscricao: InscricaoPublica; nova: boolean };

function Situacao({ inscricao, nova }: PropsDaSituacao) {
  if (inscricao.status === "CONFIRMADA") {
    return <Alerta tipo="success">Inscrição confirmada.</Alerta>;
  }
  if (inscricao.status === "CANCELADA") {
    return <Alerta tipo="secondary">Esta inscrição foi cancelada.</Alerta>;
  }
  return (
    <Alerta tipo="warning">
      {nova
        ? "As vagas acabaram. Você entrou na lista de espera."
        : "Você está na lista de espera."}{" "}
      Posição: {inscricao.posicaoNaEspera}.
    </Alerta>
  );
}
