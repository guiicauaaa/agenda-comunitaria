import type { StatusAtividade, StatusInscricao, TipoAtividade } from "../api/tipos";

type Props = { valor: TipoAtividade | StatusAtividade | StatusInscricao };

const SELOS: Record<Props["valor"], { texto: string; classe: string }> = {
  OFICINA: { texto: "Oficina", classe: "text-bg-primary" },
  EVENTO: { texto: "Evento", classe: "text-bg-info" },
  RASCUNHO: { texto: "Rascunho", classe: "text-bg-secondary" },
  PUBLICADA: { texto: "Publicada", classe: "text-bg-success" },
  CANCELADA: { texto: "Cancelada", classe: "text-bg-danger" },
  CONFIRMADA: { texto: "Confirmada", classe: "text-bg-success" },
  ESPERA: { texto: "Lista de espera", classe: "text-bg-warning" },
};

export function Selo({ valor }: Props) {
  const { texto, classe } = SELOS[valor];
  return <span className={`badge ${classe}`}>{texto}</span>;
}
