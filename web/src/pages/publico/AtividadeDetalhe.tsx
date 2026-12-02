import { Link, useNavigate, useParams } from "react-router";
import { api } from "../../api/cliente";
import type { AtividadeSaida, InscricaoPublica } from "../../api/tipos";
import { Alerta } from "../../components/Alerta";
import { Carregando } from "../../components/Carregando";
import { ErroDeBusca } from "../../components/ErroDeBusca";
import { FormularioInscricao } from "../../components/FormularioInscricao";
import { Selo } from "../../components/Selo";
import { useDados } from "../../hooks/useDados";
import { formatarEncontro, textoDasVagas } from "../../util/formato";

export function AtividadeDetalhe() {
  const { id } = useParams();
  const navegar = useNavigate();
  const {
    dados: atividade,
    erro,
    recarregar,
  } = useDados<AtividadeSaida>(`/publico/atividades/${id}`);

  if (erro) {
    return (
      <>
        <ErroDeBusca mensagem={erro} aoTentarDeNovo={recarregar} />
        <Link to="/">Ver a agenda</Link>
      </>
    );
  }
  if (!atividade) return <Carregando />;

  async function inscrever(dados: { nome: string; telefone: string }) {
    const inscricao = await api.post<InscricaoPublica>(`/publico/atividades/${id}/inscricoes`, {
      ...dados,
      aceite: true,
    });
    // a página da inscrição é o comprovante: é por ela que a pessoa consulta e cancela
    navegar(`/inscricao/${inscricao.codigo}`, { state: { nova: true } });
  }

  return (
    <article className="col-lg-8 mx-auto">
      <p className="mb-2">
        <Selo valor={atividade.tipo} />
      </p>
      <h1 className="h3">{atividade.titulo}</h1>

      <dl className="mb-4">
        <dt>{atividade.encontros.length > 1 ? "Encontros" : "Quando"}</dt>
        {atividade.encontros.map((encontro) => (
          <dd key={encontro.id} className="mb-1">
            {formatarEncontro(encontro)}
          </dd>
        ))}
        <dt className="mt-2">Onde</dt>
        <dd>{atividade.local}</dd>
        {atividade.categorias.length > 0 && (
          <>
            <dt>Categorias</dt>
            <dd>{atividade.categorias.map((categoria) => categoria.nome).join(", ")}</dd>
          </>
        )}
        <dt>Vagas</dt>
        <dd>{textoDasVagas(atividade)}</dd>
      </dl>

      <section className="border rounded p-3 mb-4 bg-body-tertiary">
        <h2 className="h5">Inscrição</h2>
        <BlocoDeInscricao atividade={atividade} aoInscrever={inscrever} />
      </section>

      <h2 className="h5">Sobre a atividade</h2>
      <p className="descricao">{atividade.descricao}</p>
    </article>
  );
}

type PropsDoBloco = {
  atividade: AtividadeSaida;
  aoInscrever: (dados: { nome: string; telefone: string }) => Promise<void>;
};

// vale a primeira condição verdadeira, de cima para baixo
function BlocoDeInscricao({ atividade, aoInscrever }: PropsDoBloco) {
  if (atividade.status === "CANCELADA") {
    return <Alerta tipo="warning">Esta atividade foi cancelada.</Alerta>;
  }
  if (atividade.terminou) {
    return <Alerta tipo="secondary">Esta atividade já aconteceu.</Alerta>;
  }
  if (!atividade.inscricoesAbertas) {
    return (
      <Alerta tipo="info">As inscrições pelo site estão encerradas. Procure a organização.</Alerta>
    );
  }
  if (atividade.vagasLivres === 0) {
    return (
      <>
        <p>As vagas acabaram. Você pode entrar na lista de espera.</p>
        <FormularioInscricao
          comAceite
          textoBotao="Entrar na lista de espera"
          aoEnviar={aoInscrever}
        />
      </>
    );
  }
  return <FormularioInscricao comAceite textoBotao="Quero participar" aoEnviar={aoInscrever} />;
}
