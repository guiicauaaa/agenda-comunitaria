import { useId } from "react";

type Props = {
  rotulo: string;
  nome: string;
  valor: string;
  aoMudar: (valor: string) => void;
  erro?: string;
  tipo?: string;
  ajuda?: string;
  // com linhas, o campo vira uma caixa de texto de várias linhas
  linhas?: number;
  placeholder?: string;
  inputMode?: "text" | "numeric" | "tel" | "email";
  autoComplete?: string;
  maximo?: number;
  desabilitado?: boolean;
};

// rótulo, campo e mensagem de erro, sempre do mesmo jeito em todos os formulários
export function Campo(props: Props) {
  const id = useId();
  const idDaMensagem = `${id}-mensagem`;
  const mensagem = props.erro ?? props.ajuda;

  const comuns = {
    id,
    name: props.nome,
    className: `form-control${props.erro ? " is-invalid" : ""}`,
    value: props.valor,
    placeholder: props.placeholder,
    maxLength: props.maximo,
    disabled: props.desabilitado,
    "aria-invalid": props.erro ? true : undefined,
    "aria-describedby": mensagem ? idDaMensagem : undefined,
  };

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {props.rotulo}
      </label>
      {props.linhas ? (
        <textarea
          {...comuns}
          rows={props.linhas}
          onChange={(evento) => props.aoMudar(evento.target.value)}
        />
      ) : (
        <input
          {...comuns}
          type={props.tipo ?? "text"}
          inputMode={props.inputMode}
          autoComplete={props.autoComplete}
          onChange={(evento) => props.aoMudar(evento.target.value)}
        />
      )}
      {mensagem && (
        <div id={idDaMensagem} className={props.erro ? "invalid-feedback" : "form-text"}>
          {mensagem}
        </div>
      )}
    </div>
  );
}
