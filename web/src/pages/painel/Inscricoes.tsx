import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { api, ErroApi } from "../../api/cliente";
import type { AtividadeSaida, InscricaoSaida } from "../../api/tipos";
import { Alerta } from "../../components/Alerta";
import { BarraBusca } from "../../components/BarraBusca";
import { Carregando } from "../../components/Carregando";
import { ErroDeBusca } from "../../components/ErroDeBusca";
import { FormularioInscricao } from "../../components/FormularioInscricao";
import { Paginacao } from "../../components/Paginacao";
import { Selo } from "../../components/Selo";
import { useAuth } from "../../hooks/useAuth";
import { useDados } from "../../hooks/useDados";
import { useFiltros } from "../../hooks/useFiltros";
import { usePaginado } from "../../hooks/usePaginado";
import {
  encontroDaVez,
  formatarDataHora,
  formatarMomento,
  formatarTelefone,
  linkWhatsApp,
  plural,
  quandoAcontece,
} from "../../util/formato";

// frase verde no alto da página depois de uma ação, às vezes com um link de WhatsApp
type Aviso = { texto: string; whatsapp?: string };

function mensagemDaVaga(inscricao: InscricaoSaida, atividade: AtividadeSaida): string {
  const proximo = formatarDataHora(encontroDaVez(atividade).encontro.inicio);
  return `Olá, ${inscricao.nome}. Abriu uma vaga em ${atividade.titulo}, dia ${proximo}. A sua inscrição está confirmada.`;
}

export function Inscricoes() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const { state } = useLocation();
  const admin = usuario?.perfil === "ADMIN";

  const { valor, filtrar, pagina, irParaPagina } = useFiltros();
  const busca = valor("busca");
  const status = valor("status");

  const atividadeBuscada = useDados<AtividadeSaida>(`/atividades/${id}`);
  const lista = usePaginado<InscricaoSaida>(`/atividades/${id}/inscricoes`, {
    busca,
    status,
    pagina,
    tamanho: 20,
  });

  const avisoDaNavegacao = (state as { aviso?: string } | null)?.aviso;
  const [aviso, setAviso] = useState<Aviso | null>(
    avisoDaNavegacao ? { texto: avisoDaNavegacao } : null,
  );
  const [falha, setFalha] = useState<string | null>(null);
  const [adicionando, setAdicionando] = useState(false);

  const atividade = atividadeBuscada.dados;
  if (atividadeBuscada.erro) {
    return (
      <>
        <ErroDeBusca
          mensagem={atividadeBuscada.erro}
          aoTentarDeNovo={atividadeBuscada.recarregar}
        />
        <Link to="/painel">Voltar ao painel</Link>
      </>
    );
  }
  if (!atividade) return <Carregando />;

  function recarregar() {
    atividadeBuscada.recarregar();
    lista.recarregar();
  }

  // roda uma ação da página: mostra o aviso que ela devolve ou a mensagem de erro da API
  async function executar(acao: () => Promise<Aviso>) {
    setFalha(null);
    setAviso(null);
    try {
      setAviso(await acao());
      recarregar();
    } catch (problema) {
      setFalha(problema instanceof ErroApi ? problema.message : "Algo deu errado. Tente de novo.");
    }
  }

  function publicar() {
    executar(async () => {
      await api.post(`/atividades/${id}/publicar`);
      return { texto: "Atividade publicada." };
    });
  }

  function cancelarAtividade() {
    if (!window.confirm("Cancelar esta atividade? Isso não tem volta.")) return;
    executar(async () => {
      await api.post(`/atividades/${id}/cancelar`);
      return { texto: "Atividade cancelada. Avise os inscritos." };
    });
  }

  async function excluir() {
    if (!window.confirm("Excluir esta atividade?")) return;
    setFalha(null);
    try {
      await api.del(`/atividades/${id}`);
      navegar("/painel", { state: { aviso: "Atividade excluída." } });
    } catch (problema) {
      setFalha(problema instanceof ErroApi ? problema.message : "Algo deu errado. Tente de novo.");
    }
  }

  async function copiarLink() {
    const link = `${window.location.origin}/atividades/${id}`;
    setFalha(null);
    try {
      await navigator.clipboard.writeText(link);
      setAviso({ texto: "Link copiado." });
    } catch {
      // fora de https o navegador não deixa copiar: o link aparece para ser copiado à mão
      setAviso({ texto: `Link da atividade: ${link}` });
    }
  }

  // o erro desta ação aparece dentro do próprio formulário
  async function adicionarPessoa(dados: { nome: string; telefone: string }) {
    const inscricao = await api.post<InscricaoSaida>(`/atividades/${id}/inscricoes`, dados);
    setAdicionando(false);
    setAviso({
      texto:
        inscricao.status === "ESPERA"
          ? `Sem vaga. ${inscricao.nome} entrou na lista de espera.`
          : `Inscrição de ${inscricao.nome} confirmada.`,
    });
    recarregar();
  }

  function cancelarInscricao(inscricao: InscricaoSaida, atividade: AtividadeSaida) {
    if (!window.confirm(`Cancelar a inscrição de ${inscricao.nome}?`)) return;
    executar(async () => {
      const { promovidas } = await api.post<{ promovidas: InscricaoSaida[] }>(
        `/inscricoes/${inscricao.id}/cancelar`,
      );
      if (promovidas.length === 0) return { texto: "Inscrição cancelada." };

      // quem saiu da espera precisa ser avisado: o sistema não envia mensagem sozinho
      const [promovida] = promovidas;
      return {
        texto: `Inscrição cancelada. ${promovida.nome} saiu da lista de espera.`,
        whatsapp: linkWhatsApp(promovida.telefone, mensagemDaVaga(promovida, atividade)),
      };
    });
  }

  function apagarDados(inscricao: InscricaoSaida) {
    if (!window.confirm(`Apagar os dados de ${inscricao.nome}? Isso não tem volta.`)) return;
    executar(async () => {
      await api.del(`/inscricoes/${inscricao.id}`);
      return { texto: "Dados apagados." };
    });
  }

  const publicada = atividade.status === "PUBLICADA";
  const filtrando = busca !== "" || status !== "";

  return (
    <>
      <p className="mb-2">
        <Link to="/painel">Atividades</Link>
      </p>
      <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
        <h1 className="h3 mb-0">{atividade.titulo}</h1>
        <Selo valor={atividade.status} />
        <Selo valor={atividade.tipo} />
      </div>
      <p className="mb-1">
        {quandoAcontece(atividade)}, em {atividade.local}
      </p>
      <p>
        <strong>Confirmadas:</strong> {atividade.confirmadas}
        {atividade.vagas !== null && ` de ${atividade.vagas}`}
        <span className="mx-2">|</span>
        <strong>Em espera:</strong> {atividade.espera}
        <span className="mx-2">|</span>
        <strong>Encontros realizados:</strong> {atividade.encontrosRealizados} de{" "}
        {atividade.encontros.length}
      </p>

      <div className="d-flex flex-wrap gap-2 mb-3">
        {publicada && (
          <Link className="btn btn-primary" to={`/painel/atividades/${id}/chamada`}>
            Fazer chamada
          </Link>
        )}
        {publicada && !atividade.terminou && (
          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={() => setAdicionando(!adicionando)}
          >
            Adicionar pessoa
          </button>
        )}
        {admin && atividade.status === "RASCUNHO" && (
          <button type="button" className="btn btn-success" onClick={publicar}>
            Publicar
          </button>
        )}
        {admin && atividade.status !== "CANCELADA" && (
          <Link className="btn btn-outline-secondary" to={`/painel/atividades/${id}/editar`}>
            Editar
          </Link>
        )}
        {publicada && (
          <button type="button" className="btn btn-outline-secondary" onClick={copiarLink}>
            Copiar link de divulgação
          </button>
        )}
        {admin && publicada && (
          <button type="button" className="btn btn-outline-danger" onClick={cancelarAtividade}>
            Cancelar atividade
          </button>
        )}
        {admin && (
          <button type="button" className="btn btn-outline-danger" onClick={excluir}>
            Excluir
          </button>
        )}
      </div>

      {aviso && (
        <Alerta tipo="success">
          {aviso.texto}{" "}
          {aviso.whatsapp && (
            <a href={aviso.whatsapp} target="_blank" rel="noreferrer">
              Avisar no WhatsApp
            </a>
          )}
        </Alerta>
      )}
      {falha && <Alerta tipo="danger">{falha}</Alerta>}

      {adicionando && (
        <section className="border rounded p-3 mb-3 bg-body-tertiary col-lg-6">
          <h2 className="h5">Adicionar pessoa</h2>
          <FormularioInscricao
            comAceite={false}
            textoBotao="Inscrever"
            aoEnviar={adicionarPessoa}
          />
        </section>
      )}

      <h2 className="h5">Inscrições</h2>
      <div className="row g-2 mb-3">
        <div className="col-md-8">
          <BarraBusca
            key={busca}
            valor={busca}
            rotulo="Buscar por nome ou telefone"
            aoBuscar={(texto) => filtrar("busca", texto)}
          />
        </div>
        <div className="col-md-4">
          <select
            className="form-select"
            aria-label="Situação da inscrição"
            value={status}
            onChange={(evento) => filtrar("status", evento.target.value)}
          >
            <option value="">Todas</option>
            <option value="CONFIRMADA">Confirmadas</option>
            <option value="ESPERA">Lista de espera</option>
            <option value="CANCELADA">Canceladas</option>
          </select>
        </div>
      </div>

      {lista.erro && <ErroDeBusca mensagem={lista.erro} aoTentarDeNovo={lista.recarregar} />}
      {lista.carregando && lista.itens.length === 0 && <Carregando />}
      {!lista.carregando && !lista.erro && lista.itens.length === 0 && (
        <p>{filtrando ? "Nenhuma inscrição encontrada." : "Ninguém se inscreveu ainda."}</p>
      )}

      <ul className="list-group">
        {lista.itens.map((inscricao) => (
          <li key={inscricao.id} className="list-group-item">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="fw-semibold">{inscricao.nome}</span>
              <Selo valor={inscricao.status} />
              {inscricao.origem === "EQUIPE" && <span className="small">Inscrita pela equipe</span>}
            </div>
            <div className="small">
              <a href={linkWhatsApp(inscricao.telefone)} target="_blank" rel="noreferrer">
                {formatarTelefone(inscricao.telefone)}
              </a>
              {inscricao.status === "CONFIRMADA" && atividade.encontrosRealizados > 0 && (
                <span className="ms-2">
                  {inscricao.presencas} de{" "}
                  {plural(atividade.encontrosRealizados, "presença", "presenças")}
                </span>
              )}
            </div>
            {inscricao.promovidaEm && (
              <div className="small">
                Saiu da espera em {formatarMomento(inscricao.promovidaEm)}.{" "}
                <a
                  href={linkWhatsApp(inscricao.telefone, mensagemDaVaga(inscricao, atividade))}
                  target="_blank"
                  rel="noreferrer"
                >
                  Avisar no WhatsApp
                </a>
              </div>
            )}
            <div className="d-flex flex-wrap gap-2 mt-2">
              {inscricao.status !== "CANCELADA" && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => cancelarInscricao(inscricao, atividade)}
                >
                  Cancelar inscrição
                </button>
              )}
              {admin && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => apagarDados(inscricao)}
                >
                  Apagar dados
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      <Paginacao pagina={pagina} paginas={lista.paginas} aoMudar={irParaPagina} />
    </>
  );
}
