import { useNavigate } from "react-router";
import { api } from "../../api/cliente";
import { Alerta } from "../../components/Alerta";
import { Campo } from "../../components/Campo";
import { useAuth } from "../../hooks/useAuth";
import { useFormulario } from "../../hooks/useFormulario";
import { validarSenha } from "../../util/validacoes";

export function Conta() {
  const { usuario, atualizarUsuario } = useAuth();
  const navegar = useNavigate();
  const { valores, erros, erroGeral, enviando, mudar, enviar } = useFormulario(
    { senhaAtual: "", novaSenha: "", repetir: "" },
    validarSenha,
  );

  if (!usuario) return null;

  const aoTrocar = enviar(async ({ senhaAtual, novaSenha }) => {
    await api.put("/auth/senha", { senhaAtual, novaSenha });
    // a troca libera o resto do painel para quem estava com a senha provisória
    atualizarUsuario({ ...usuario, senhaProvisoria: false });
    navegar("/painel", { state: { aviso: "Senha alterada." } });
  });

  return (
    <div className="col-md-8 col-lg-5">
      <h1 className="h3">Minha conta</h1>
      <p>
        {usuario.nome}
        <br />
        <span className="small">{usuario.email}</span>
      </p>

      {usuario.senhaProvisoria && (
        <Alerta tipo="warning">Troque a senha provisória para continuar.</Alerta>
      )}

      <h2 className="h5">Trocar a senha</h2>
      <form onSubmit={aoTrocar} noValidate>
        <Campo
          rotulo="Senha atual"
          nome="senhaAtual"
          tipo="password"
          autoComplete="current-password"
          valor={valores.senhaAtual}
          aoMudar={(senha) => mudar("senhaAtual", senha)}
          erro={erros.senhaAtual}
        />
        <Campo
          rotulo="Nova senha"
          nome="novaSenha"
          tipo="password"
          autoComplete="new-password"
          valor={valores.novaSenha}
          aoMudar={(senha) => mudar("novaSenha", senha)}
          erro={erros.novaSenha}
          ajuda="De 8 a 72 caracteres."
        />
        <Campo
          rotulo="Repetir a nova senha"
          nome="repetir"
          tipo="password"
          autoComplete="new-password"
          valor={valores.repetir}
          aoMudar={(senha) => mudar("repetir", senha)}
          erro={erros.repetir}
        />
        {erroGeral && <Alerta tipo="danger">{erroGeral}</Alerta>}
        <div className="d-grid d-md-block">
          <button type="submit" className="btn btn-primary" disabled={enviando}>
            {enviando ? "Enviando..." : "Trocar a senha"}
          </button>
        </div>
      </form>
    </div>
  );
}
