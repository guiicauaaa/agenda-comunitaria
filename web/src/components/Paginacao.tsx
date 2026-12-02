type Props = {
  pagina: number;
  paginas: number;
  aoMudar: (pagina: number) => void;
};

export function Paginacao({ pagina, paginas, aoMudar }: Props) {
  if (paginas <= 1) return null;

  return (
    <nav
      className="d-flex justify-content-between align-items-center mt-3"
      aria-label="Páginas da lista"
    >
      <button
        type="button"
        className="btn btn-outline-primary"
        disabled={pagina <= 1}
        onClick={() => aoMudar(pagina - 1)}
      >
        Anterior
      </button>
      <span>
        Página {pagina} de {paginas}
      </span>
      <button
        type="button"
        className="btn btn-outline-primary"
        disabled={pagina >= paginas}
        onClick={() => aoMudar(pagina + 1)}
      >
        Próxima
      </button>
    </nav>
  );
}
