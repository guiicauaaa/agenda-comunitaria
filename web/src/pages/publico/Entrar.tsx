import { Navigate, useNavigate } from "react-router";
import { Alerta } from "../../components/Alerta";
import { Campo } from "../../components/Campo";
import { useAuth } from "../../hooks/useAuth";
import { useFormulario } from "../../hooks/useFormulario";
import { validarLogin } from "../../util/validacoes";

export function Entrar() {
  const { usuario, entrar } = useAuth();
  const navegar = useNavigate();
  const { valores, erros, erroGeral, enviando, mudar, enviar } = useFormulario(
    { email: "", senha: "" },
    validarLogin,
  );

  // quem já está logado não precisa ver o formulário
  if (usuario && !enviando) {
    return <Navigate to="/painel" replace />;
  }

  const aoEntrar = enviar(async ({ email, senha }) => {
    const logado = await entrar(email.trim(), senha);
    navegar(logado.senhaProvisoria ? "/painel/conta" : "/painel");
  });

  return (
    <div className="col-md-8 col-lg-5 mx-auto">
      <h1 className="h3">Área da equipe</h1>
      <form onSubmit={aoEntrar} noValidate>
        <Campo
          rotulo="E-mail"
          nome="email"
          tipo="email"
          inputMode="email"
          autoComplete="username"
          valor={valores.email}
          aoMudar={(email) => mudar("email", email)}
          erro={erros.email}
        />
        <Campo
          rotulo="Senha"
          nome="senha"
          tipo="password"
          autoComplete="current-password"
          valor={valores.senha}
          aoMudar={(senha) => mudar("senha", senha)}
          erro={erros.senha}
        />
        {erroGeral && <Alerta tipo="danger">{erroGeral}</Alerta>}
        <div className="d-grid">
          <button type="submit" className="btn btn-primary" disabled={enviando}>
            {enviando ? "Enviando..." : "Entrar"}
          </button>
        </div>
      </form>
    </div>
  );
}
