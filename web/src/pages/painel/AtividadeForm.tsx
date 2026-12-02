import { Link, useNavigate, useParams } from "react-router";
import { api } from "../../api/cliente";
import type { AtividadeSaida, Categoria, TipoAtividade } from "../../api/tipos";
import { Alerta } from "../../components/Alerta";
import { Campo } from "../../components/Campo";
import { Carregando } from "../../components/Carregando";
import { ErroDeBusca } from "../../components/ErroDeBusca";
import { useDados } from "../../hooks/useDados";
import { useFormulario } from "../../hooks/useFormulario";
import { paraCampos, paraIso } from "../../util/formato";
import { validarAtividade } from "../../util/validacoes";
import type { DadosDeAtividade, EncontroDoFormulario } from "../../util/validacoes";

const MAXIMO_DE_ENCONTROS = 40;

// a mesma página cria e edita. na edição, o formulário só aparece depois que a atividade chega
export function AtividadeForm() {
  const { id } = useParams();
  const categorias = useDados<Categoria[]>("/publico/categorias");
  const atividade = useDados<AtividadeSaida>(id ? `/atividades/${id}` : null);

  const erro = categorias.erro ?? atividade.erro;
  if (erro) {
    return <ErroDeBusca mensagem={erro} aoTentarDeNovo={atividade.recarregar} />;
  }
  if (!categorias.dados || (id && !atividade.dados)) {
    return <Carregando />;
  }

  return <Formulario atividade={atividade.dados} categorias={categorias.dados} />;
}

function valoresIniciais(atividade: AtividadeSaida | null): DadosDeAtividade {
  if (!atividade) {
    return {
      tipo: "OFICINA",
      titulo: "",
      descricao: "",
      local: "",
      vagas: "",
      categoriaIds: [],
      encontros: [{ data: "", inicio: "", fim: "" }],
    };
  }

  return {
    tipo: atividade.tipo,
    titulo: atividade.titulo,
    descricao: atividade.descricao,
    local: atividade.local,
    vagas: atividade.vagas === null ? "" : String(atividade.vagas),
    categoriaIds: atividade.categorias.map((categoria) => categoria.id),
    encontros: atividade.encontros.map((encontro) => {
      const inicio = paraCampos(encontro.inicio);
      return {
        id: encontro.id,
        data: inicio.data,
        inicio: inicio.hora,
        fim: paraCampos(encontro.fim).hora,
      };
    }),
  };
}

// o encontro novo já vem uma semana depois do anterior, no mesmo horário
function proximoEncontro(anterior: EncontroDoFormulario): EncontroDoFormulario {
  if (!anterior.data) return { data: "", inicio: anterior.inicio, fim: anterior.fim };

  const dia = new Date(`${anterior.data}T12:00:00Z`);
  dia.setUTCDate(dia.getUTCDate() + 7);
  return { data: dia.toISOString().slice(0, 10), inicio: anterior.inicio, fim: anterior.fim };
}

type Props = { atividade: AtividadeSaida | null; categorias: Categoria[] };

function Formulario({ atividade, categorias }: Props) {
  const navegar = useNavigate();
  const { valores, erros, erroGeral, enviando, mudar, enviar } = useFormulario(
    valoresIniciais(atividade),
    validarAtividade,
  );
  const oficina = valores.tipo === "OFICINA";

  function mudarTipo(tipo: TipoAtividade) {
    mudar("tipo", tipo);
    // o evento tem um encontro só
    if (tipo === "EVENTO") mudar("encontros", valores.encontros.slice(0, 1));
  }

  function mudarEncontro(posicao: number, campo: "data" | "inicio" | "fim", valor: string) {
    mudar(
      "encontros",
      valores.encontros.map((encontro, indice) =>
        indice === posicao ? { ...encontro, [campo]: valor } : encontro,
      ),
    );
  }

  function alternarCategoria(categoriaId: number) {
    const marcadas = valores.categoriaIds;
    mudar(
      "categoriaIds",
      marcadas.includes(categoriaId)
        ? marcadas.filter((marcada) => marcada !== categoriaId)
        : [...marcadas, categoriaId],
    );
  }

  const aoSalvar = enviar(async (dados) => {
    const corpo = {
      tipo: dados.tipo,
      titulo: dados.titulo.trim(),
      descricao: dados.descricao.trim(),
      local: dados.local.trim(),
      categoriaIds: dados.categoriaIds,
      encontros: dados.encontros.map((encontro) => ({
        id: encontro.id,
        inicio: paraIso(encontro.data, encontro.inicio),
        fim: paraIso(encontro.data, encontro.fim),
      })),
      // o evento não tem vagas
      vagas: dados.tipo === "OFICINA" ? Number(dados.vagas) : undefined,
    };

    const salva = atividade
      ? await api.put<AtividadeSaida>(`/atividades/${atividade.id}`, corpo)
      : await api.post<AtividadeSaida>("/atividades", corpo);

    navegar(`/painel/atividades/${salva.id}`, {
      state: {
        aviso: atividade ? "Atividade salva." : "Rascunho salvo. Publique para aparecer na agenda.",
      },
    });
  });

  return (
    <form className="col-lg-8" onSubmit={aoSalvar} noValidate>
      <h1 className="h3">{atividade ? "Editar atividade" : "Nova atividade"}</h1>

      <div className="mb-3">
        <label htmlFor="tipo" className="form-label">
          Tipo
        </label>
        <select
          id="tipo"
          className="form-select"
          value={valores.tipo}
          disabled={atividade !== null}
          onChange={(evento) => mudarTipo(evento.target.value as TipoAtividade)}
        >
          <option value="OFICINA">Oficina</option>
          <option value="EVENTO">Evento</option>
        </select>
        <div className="form-text">
          {oficina
            ? "Turma com vagas, lista de espera e um ou mais encontros."
            : "Entrada livre, num dia só."}
          {atividade && " O tipo não muda depois de criada."}
        </div>
      </div>

      <Campo
        rotulo="Título"
        nome="titulo"
        valor={valores.titulo}
        aoMudar={(titulo) => mudar("titulo", titulo)}
        erro={erros.titulo}
        maximo={100}
      />
      <Campo
        rotulo="Descrição"
        nome="descricao"
        linhas={5}
        valor={valores.descricao}
        aoMudar={(descricao) => mudar("descricao", descricao)}
        erro={erros.descricao}
        maximo={2000}
      />
      <Campo
        rotulo="Local"
        nome="local"
        valor={valores.local}
        aoMudar={(local) => mudar("local", local)}
        erro={erros.local}
        maximo={120}
      />

      {oficina && (
        <Campo
          rotulo="Vagas"
          nome="vagas"
          tipo="number"
          inputMode="numeric"
          valor={valores.vagas}
          aoMudar={(vagas) => mudar("vagas", vagas)}
          erro={erros.vagas}
          ajuda="Quando as vagas acabam, as próximas inscrições vão para a lista de espera."
        />
      )}

      <fieldset className="mb-3">
        <legend className="form-label fs-6">{oficina ? "Encontros" : "Data e horário"}</legend>
        {valores.encontros.map((encontro, posicao) => (
          <div key={encontro.id ?? `novo-${posicao}`} className="row g-2 align-items-end mb-2">
            <div className="col-12 col-md-4">
              <label htmlFor={`data-${posicao}`} className="form-label small mb-1">
                Data
              </label>
              <input
                id={`data-${posicao}`}
                type="date"
                className="form-control"
                value={encontro.data}
                onChange={(evento) => mudarEncontro(posicao, "data", evento.target.value)}
              />
            </div>
            <div className="col-6 col-md-3">
              <label htmlFor={`inicio-${posicao}`} className="form-label small mb-1">
                Início
              </label>
              <input
                id={`inicio-${posicao}`}
                type="time"
                className="form-control"
                value={encontro.inicio}
                onChange={(evento) => mudarEncontro(posicao, "inicio", evento.target.value)}
              />
            </div>
            <div className="col-6 col-md-3">
              <label htmlFor={`fim-${posicao}`} className="form-label small mb-1">
                Fim
              </label>
              <input
                id={`fim-${posicao}`}
                type="time"
                className="form-control"
                value={encontro.fim}
                onChange={(evento) => mudarEncontro(posicao, "fim", evento.target.value)}
              />
            </div>
            {valores.encontros.length > 1 && (
              <div className="col-12 col-md-2">
                <button
                  type="button"
                  className="btn btn-outline-danger w-100"
                  onClick={() =>
                    mudar(
                      "encontros",
                      valores.encontros.filter((_, indice) => indice !== posicao),
                    )
                  }
                >
                  Remover
                </button>
              </div>
            )}
          </div>
        ))}
        {erros.encontros && <div className="text-danger small mb-2">{erros.encontros}</div>}
        {oficina && valores.encontros.length < MAXIMO_DE_ENCONTROS && (
          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={() =>
              mudar("encontros", [
                ...valores.encontros,
                proximoEncontro(valores.encontros[valores.encontros.length - 1]),
              ])
            }
          >
            Adicionar encontro
          </button>
        )}
      </fieldset>

      <fieldset className="mb-3">
        <legend className="form-label fs-6">Categorias</legend>
        {categorias.length === 0 && (
          <p className="small">Nenhuma categoria cadastrada. Crie em Configurações.</p>
        )}
        {categorias.map((categoria) => (
          <div key={categoria.id} className="form-check form-check-inline">
            <input
              id={`categoria-${categoria.id}`}
              type="checkbox"
              className="form-check-input"
              checked={valores.categoriaIds.includes(categoria.id)}
              onChange={() => alternarCategoria(categoria.id)}
            />
            <label htmlFor={`categoria-${categoria.id}`} className="form-check-label">
              {categoria.nome}
            </label>
          </div>
        ))}
        {erros.categoriaIds && <div className="text-danger small">{erros.categoriaIds}</div>}
      </fieldset>

      {erroGeral && <Alerta tipo="danger">{erroGeral}</Alerta>}

      <div className="d-grid gap-2 d-md-flex">
        <button type="submit" className="btn btn-primary" disabled={enviando}>
          {enviando ? "Enviando..." : "Salvar"}
        </button>
        <Link
          className="btn btn-outline-secondary"
          to={atividade ? `/painel/atividades/${atividade.id}` : "/painel"}
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
