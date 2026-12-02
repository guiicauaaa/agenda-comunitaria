import { Link } from "react-router";
import { useFormulario } from "../hooks/useFormulario";
import { mascararTelefone, soDigitos } from "../util/formato";
import { validarInscricao } from "../util/validacoes";
import { Alerta } from "./Alerta";
import { Campo } from "./Campo";

type Props = {
  // no site a inscrição só entra com o aviso de privacidade aceito. no painel não há a caixa
  comAceite: boolean;
  textoBotao: string;
  aoEnviar: (dados: { nome: string; telefone: string }) => Promise<void>;
};

export function FormularioInscricao({ comAceite, textoBotao, aoEnviar }: Props) {
  const { valores, erros, erroGeral, enviando, mudar, enviar } = useFormulario(
    { nome: "", telefone: "", aceite: false },
    (dados) => validarInscricao(dados, comAceite),
  );

  const aoConfirmar = enviar((dados) =>
    aoEnviar({ nome: dados.nome.trim(), telefone: soDigitos(dados.telefone) }),
  );

  return (
    <form onSubmit={aoConfirmar} noValidate>
      <Campo
        rotulo="Nome de quem vai participar"
        nome="nome"
        valor={valores.nome}
        aoMudar={(nome) => mudar("nome", nome)}
        erro={erros.nome}
        autoComplete="name"
        maximo={80}
      />
      <Campo
        rotulo="Telefone com DDD"
        nome="telefone"
        tipo="tel"
        inputMode="numeric"
        autoComplete="tel"
        placeholder="(62) 90000-0000"
        valor={valores.telefone}
        aoMudar={(telefone) => mudar("telefone", mascararTelefone(telefone))}
        erro={erros.telefone}
      />

      {comAceite && (
        <div className="form-check mb-3">
          <input
            id="aceite"
            type="checkbox"
            className={`form-check-input${erros.aceite ? " is-invalid" : ""}`}
            checked={valores.aceite}
            onChange={(evento) => mudar("aceite", evento.target.checked)}
          />
          <label htmlFor="aceite" className="form-check-label">
            Li o{" "}
            <Link to="/privacidade" target="_blank">
              aviso de privacidade
            </Link>
            . Meu nome e meu telefone serão usados só para esta inscrição.
          </label>
          {erros.aceite && <div className="invalid-feedback">{erros.aceite}</div>}
        </div>
      )}

      {erroGeral && <Alerta tipo="danger">{erroGeral}</Alerta>}

      <div className="d-grid d-md-block">
        <button type="submit" className="btn btn-primary" disabled={enviando}>
          {enviando ? "Enviando..." : textoBotao}
        </button>
      </div>
    </form>
  );
}
