import { useState } from "react";
import { api, ErroApi } from "../../api/cliente";
import type { Categoria, Organizacao } from "../../api/tipos";
import { Alerta } from "../../components/Alerta";
import { Campo } from "../../components/Campo";
import { Carregando } from "../../components/Carregando";
import { ErroDeBusca } from "../../components/ErroDeBusca";
import { useDados } from "../../hooks/useDados";
import { useFormulario } from "../../hooks/useFormulario";
import { formatarTelefone, mascararTelefone, soDigitos } from "../../util/formato";
import { validarCategoria, validarOrganizacao } from "../../util/validacoes";

export function Configuracoes() {
  const { dados: organizacao, erro, recarregar } = useDados<Organizacao>("/publico/organizacao");

  return (
    <div className="col-lg-8">
      <h1 className="h3">Configurações</h1>

      <h2 className="h5 mt-4">Dados da organização</h2>
      <p className="small">Aparecem no topo e no rodapé da agenda pública.</p>
      {erro && <ErroDeBusca mensagem={erro} aoTentarDeNovo={recarregar} />}
      {!organizacao && !erro && <Carregando />}
      {organizacao && <FormularioDaOrganizacao organizacao={organizacao} />}

      <h2 className="h5 mt-5">Categorias</h2>
      <Categorias />
    </div>
  );
}

function FormularioDaOrganizacao({ organizacao }: { organizacao: Organizacao }) {
  const [salvo, setSalvo] = useState(false);
  const { valores, erros, erroGeral, enviando, mudar, enviar } = useFormulario(
    {
      ...organizacao,
      telefone: organizacao.telefone ? formatarTelefone(organizacao.telefone) : "",
    },
    validarOrganizacao,
  );

  const aoSalvar = enviar(async (dados) => {
    setSalvo(false);
    await api.put<Organizacao>("/organizacao", {
      nome: dados.nome.trim(),
      descricao: dados.descricao.trim(),
      telefone: soDigitos(dados.telefone),
      instagram: dados.instagram.trim(),
      endereco: dados.endereco.trim(),
    });
    setSalvo(true);
  });

  return (
    <form onSubmit={aoSalvar} noValidate>
      <Campo
        rotulo="Nome"
        nome="nome"
        valor={valores.nome}
        aoMudar={(nome) => mudar("nome", nome)}
        erro={erros.nome}
        maximo={80}
      />
      <Campo
        rotulo="Descrição"
        nome="descricao"
        linhas={3}
        valor={valores.descricao}
        aoMudar={(descricao) => mudar("descricao", descricao)}
        erro={erros.descricao}
        maximo={500}
      />
      <Campo
        rotulo="Telefone ou WhatsApp"
        nome="telefone"
        tipo="tel"
        inputMode="numeric"
        placeholder="(62) 90000-0000"
        valor={valores.telefone}
        aoMudar={(telefone) => mudar("telefone", mascararTelefone(telefone))}
        erro={erros.telefone}
      />
      <Campo
        rotulo="Instagram"
        nome="instagram"
        valor={valores.instagram}
        aoMudar={(instagram) => mudar("instagram", instagram)}
        erro={erros.instagram}
        ajuda="Só o nome do perfil, sem @."
        maximo={31}
      />
      <Campo
        rotulo="Endereço"
        nome="endereco"
        valor={valores.endereco}
        aoMudar={(endereco) => mudar("endereco", endereco)}
        erro={erros.endereco}
        maximo={160}
      />

      {erroGeral && <Alerta tipo="danger">{erroGeral}</Alerta>}
      {salvo && <Alerta tipo="success">Dados salvos.</Alerta>}

      <div className="d-grid d-md-block">
        <button type="submit" className="btn btn-primary" disabled={enviando}>
          {enviando ? "Enviando..." : "Salvar"}
        </button>
      </div>
    </form>
  );
}

function Categorias() {
  const { dados: categorias, erro, recarregar } = useDados<Categoria[]>("/publico/categorias");
  const [falha, setFalha] = useState<string | null>(null);
  const { valores, erros, erroGeral, enviando, mudar, enviar } = useFormulario(
    { nome: "" },
    validarCategoria,
  );

  const aoAdicionar = enviar(async ({ nome }) => {
    await api.post<Categoria>("/categorias", { nome: nome.trim() });
    mudar("nome", "");
    recarregar();
  });

  async function excluir(categoria: Categoria) {
    const pergunta = `Excluir a categoria ${categoria.nome}? Ela sai das atividades que a usam.`;
    if (!window.confirm(pergunta)) return;

    setFalha(null);
    try {
      await api.del(`/categorias/${categoria.id}`);
      recarregar();
    } catch (problema) {
      setFalha(problema instanceof ErroApi ? problema.message : "Algo deu errado. Tente de novo.");
    }
  }

  if (erro) return <ErroDeBusca mensagem={erro} aoTentarDeNovo={recarregar} />;
  if (!categorias) return <Carregando />;

  return (
    <>
      {falha && <Alerta tipo="danger">{falha}</Alerta>}
      {categorias.length === 0 && <p>Nenhuma categoria cadastrada.</p>}

      <ul className="list-group mb-3">
        {categorias.map((categoria) => (
          <li
            key={categoria.id}
            className="list-group-item d-flex justify-content-between align-items-center"
          >
            {categoria.nome}
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => excluir(categoria)}
            >
              Excluir
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={aoAdicionar} noValidate>
        <Campo
          rotulo="Nova categoria"
          nome="nome"
          valor={valores.nome}
          aoMudar={(nome) => mudar("nome", nome)}
          erro={erros.nome ?? erroGeral ?? undefined}
          maximo={40}
        />
        <button type="submit" className="btn btn-outline-primary" disabled={enviando}>
          {enviando ? "Enviando..." : "Adicionar"}
        </button>
      </form>
    </>
  );
}
