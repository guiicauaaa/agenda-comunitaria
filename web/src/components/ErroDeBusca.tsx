import { Alerta } from "./Alerta";

type Props = {
  mensagem: string;
  aoTentarDeNovo: () => void;
};

// aparece no lugar do conteúdo quando a busca dos dados falha
export function ErroDeBusca({ mensagem, aoTentarDeNovo }: Props) {
  return (
    <Alerta tipo="danger">
      <span className="me-3">{mensagem}</span>
      <button type="button" className="btn btn-sm btn-outline-danger" onClick={aoTentarDeNovo}>
        Tentar de novo
      </button>
    </Alerta>
  );
}
