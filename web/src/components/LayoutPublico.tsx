import { useEffect } from "react";
import { Link, Outlet } from "react-router";
import type { Organizacao } from "../api/tipos";
import { useDados } from "../hooks/useDados";
import { formatarTelefone, linkWhatsApp } from "../util/formato";

export function LayoutPublico() {
  const { dados: organizacao } = useDados<Organizacao>("/publico/organizacao");
  const nome = organizacao?.nome ?? "Agenda Comunitária";

  useEffect(() => {
    document.title = nome;
  }, [nome]);

  return (
    <div className="d-flex flex-column min-vh-100">
      <header className="navbar bg-primary" data-bs-theme="dark">
        <div className="container">
          <Link className="navbar-brand fw-semibold text-wrap" to="/">
            {nome}
          </Link>
        </div>
      </header>

      <main className="container flex-grow-1 py-4">
        <Outlet />
      </main>

      <footer className="border-top bg-body-tertiary py-4 small">
        <div className="container">
          {organizacao?.descricao && <p>{organizacao.descricao}</p>}
          <ul className="list-unstyled">
            {organizacao?.telefone && (
              <li>
                WhatsApp:{" "}
                <a href={linkWhatsApp(organizacao.telefone)}>
                  {formatarTelefone(organizacao.telefone)}
                </a>
              </li>
            )}
            {organizacao?.instagram && (
              <li>
                Instagram:{" "}
                <a href={`https://www.instagram.com/${organizacao.instagram}`}>
                  @{organizacao.instagram}
                </a>
              </li>
            )}
            {organizacao?.endereco && <li>{organizacao.endereco}</li>}
          </ul>
          <Link to="/privacidade">Aviso de privacidade</Link>
          <span className="mx-2" aria-hidden="true">
            |
          </span>
          <Link to="/entrar">Área da equipe</Link>
        </div>
      </footer>
    </div>
  );
}
