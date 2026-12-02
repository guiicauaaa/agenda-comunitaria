import { useState } from "react";
import type { FormEvent } from "react";

type Props = {
  valor: string;
  rotulo: string;
  aoBuscar: (busca: string) => void;
};

// busca pelo botão ou pela tecla Enter, sem consultar a API a cada letra.
// a página passa key={valor} para o campo acompanhar o botão de voltar do navegador
export function BarraBusca({ valor, rotulo, aoBuscar }: Props) {
  const [texto, setTexto] = useState(valor);

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    aoBuscar(texto.trim());
  }

  return (
    <form className="input-group" role="search" onSubmit={enviar}>
      <input
        type="search"
        className="form-control"
        placeholder={rotulo}
        aria-label={rotulo}
        maxLength={80}
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
      />
      <button type="submit" className="btn btn-primary">
        Buscar
      </button>
    </form>
  );
}
