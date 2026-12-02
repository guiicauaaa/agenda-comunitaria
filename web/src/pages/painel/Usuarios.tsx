import { useState } from "react";
import { api } from "../../api/cliente";
import type { Perfil, UsuarioSaida } from "../../api/tipos";
import { Alerta } from "../../components/Alerta";
import { Campo } from "../../components/Campo";
import { Carregando } from "../../components/Carregando";
import { ErroDeBusca } from "../../components/ErroDeBusca";
import { useDados } from "../../hooks/useDados";
import { useFormulario } from "../../hooks/useFormulario";
import { validarUsuario } from "../../util/validacoes";

const PERFIS: Record<Perfil, string> = { ADMIN: "Administrador", OPERADOR: "Operador" };

export function Usuarios() {
  const { dados: usuarios, erro, recarregar } = useDados<UsuarioSaida[]>("/usuarios");
  // "novo" abre o formulário vazio. um usuário abre o formulário de edição
  const [emEdicao, setEmEdicao] = useState<UsuarioSaida | "novo" | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  if (erro) return <ErroDeBusca mensagem={erro} aoTentarDeNovo={recarregar} />;
  if (!usuarios) return <Carregando />;

  function aoSalvar(comSenha: boolean) {
    setEmEdicao(null);
    setAviso(
      comSenha
        ? "Usuário salvo. Passe a senha provisória para a pessoa. Ela vai trocar no primeiro acesso."
        : "Usuário salvo.",
    );
    recarregar();
  }

  return (
    <div className="col-lg-8">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Usuários</h1>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setAviso(null);
            setEmEdicao("novo");
          }}
        >
          Novo usuário
        </button>
      </div>

      {aviso && <Alerta tipo="success">{aviso}</Alerta>}

      {emEdicao && (
        <Formulario
          key={emEdicao === "novo" ? "novo" : emEdicao.id}
          usuario={emEdicao === "novo" ? null : emEdicao}
          aoSalvar={aoSalvar}
          aoCancelar={() => setEmEdicao(null)}
        />
      )}

      <ul className="list-group">
        {usuarios.map((usuario) => (
          <li key={usuario.id} className="list-group-item">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="fw-semibold">{usuario.nome}</span>
              <span className="small">{PERFIS[usuario.perfil]}</span>
              {!usuario.ativo && <span className="badge text-bg-secondary">Inativo</span>}
              {usuario.senhaProvisoria && (
                <span className="badge text-bg-warning">Senha provisória</span>
              )}
            </div>
            <div className="small">{usuario.email}</div>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary mt-2"
              onClick={() => {
                setAviso(null);
                setEmEdicao(usuario);
              }}
            >
              Editar
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

type Props = {
  usuario: UsuarioSaida | null;
  aoSalvar: (comSenha: boolean) => void;
  aoCancelar: () => void;
};

function Formulario({ usuario, aoSalvar, aoCancelar }: Props) {
  const editando = usuario !== null;
  const { valores, erros, erroGeral, enviando, mudar, enviar } = useFormulario(
    {
      nome: usuario?.nome ?? "",
      email: usuario?.email ?? "",
      perfil: usuario?.perfil ?? ("OPERADOR" as Perfil),
      ativo: usuario?.ativo ?? true,
      senha: "",
    },
    (dados) => validarUsuario(dados, editando),
  );

  const aoEnviar = enviar(async (dados) => {
    const nome = dados.nome.trim();

    if (usuario) {
      await api.put<UsuarioSaida>(`/usuarios/${usuario.id}`, {
        nome,
        perfil: dados.perfil,
        ativo: dados.ativo,
        // a senha só vai quando o administrador digitou uma nova
        senha: dados.senha || undefined,
      });
    } else {
      await api.post<UsuarioSaida>("/usuarios", {
        nome,
        email: dados.email.trim(),
        perfil: dados.perfil,
        senha: dados.senha,
      });
    }
    aoSalvar(dados.senha !== "");
  });

  return (
    <form className="border rounded p-3 mb-3 bg-body-tertiary" onSubmit={aoEnviar} noValidate>
      <h2 className="h5">{editando ? "Editar usuário" : "Novo usuário"}</h2>
      <Campo
        rotulo="Nome"
        nome="nome"
        valor={valores.nome}
        aoMudar={(nome) => mudar("nome", nome)}
        erro={erros.nome}
        maximo={80}
      />
      <Campo
        rotulo="E-mail"
        nome="email"
        tipo="email"
        inputMode="email"
        valor={valores.email}
        aoMudar={(email) => mudar("email", email)}
        erro={erros.email}
        desabilitado={editando}
        ajuda={editando ? "O e-mail não muda." : undefined}
      />
      <div className="mb-3">
        <label htmlFor="perfil" className="form-label">
          Perfil
        </label>
        <select
          id="perfil"
          className="form-select"
          value={valores.perfil}
          onChange={(evento) => mudar("perfil", evento.target.value as Perfil)}
        >
          <option value="OPERADOR">Operador</option>
          <option value="ADMIN">Administrador</option>
        </select>
        <div className="form-text">
          {valores.perfil === "ADMIN"
            ? "Faz tudo: cria atividades, vê o relatório e cuida dos usuários."
            : "Inscreve, cancela inscrição e faz a chamada."}
        </div>
      </div>
      {editando && (
        <div className="form-check mb-3">
          <input
            id="ativo"
            type="checkbox"
            className="form-check-input"
            checked={valores.ativo}
            onChange={(evento) => mudar("ativo", evento.target.checked)}
          />
          <label htmlFor="ativo" className="form-check-label">
            Ativo
          </label>
        </div>
      )}
      <Campo
        rotulo={editando ? "Nova senha provisória (opcional)" : "Senha provisória"}
        nome="senha"
        tipo="password"
        autoComplete="new-password"
        valor={valores.senha}
        aoMudar={(senha) => mudar("senha", senha)}
        erro={erros.senha}
        ajuda="De 8 a 72 caracteres. A pessoa troca no primeiro acesso."
      />

      {erroGeral && <Alerta tipo="danger">{erroGeral}</Alerta>}

      <div className="d-grid gap-2 d-md-flex">
        <button type="submit" className="btn btn-primary" disabled={enviando}>
          {enviando ? "Enviando..." : "Salvar"}
        </button>
        <button type="button" className="btn btn-outline-secondary" onClick={aoCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
