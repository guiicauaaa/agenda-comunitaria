import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router";
import { useAuth } from "../hooks/useAuth";

const itensDaEquipe = [{ para: "/painel", texto: "Atividades" }];

const itensDoAdmin = [
  { para: "/painel/relatorio", texto: "Relatório" },
  { para: "/painel/usuarios", texto: "Usuários" },
  { para: "/painel/configuracoes", texto: "Configurações" },
];

// moldura da área interna. o menu muda conforme o perfil de quem entrou
export function LayoutPainel() {
  const { usuario, sair } = useAuth();
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    document.title = "Painel · Agenda Comunitária";
  }, []);

  const itens = usuario?.perfil === "ADMIN" ? [...itensDaEquipe, ...itensDoAdmin] : itensDaEquipe;

  return (
    <>
      <nav className="navbar navbar-expand-md bg-dark" data-bs-theme="dark">
        <div className="container">
          <Link className="navbar-brand" to="/painel">
            Agenda Comunitária
          </Link>
          <button
            type="button"
            className="navbar-toggler"
            aria-controls="menu-do-painel"
            aria-expanded={aberto}
            aria-label="Abrir o menu"
            onClick={() => setAberto(!aberto)}
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div id="menu-do-painel" className={`navbar-collapse collapse${aberto ? " show" : ""}`}>
            <ul className="navbar-nav me-auto" onClick={() => setAberto(false)}>
              {itens.map((item) => (
                <li key={item.para} className="nav-item">
                  <NavLink className="nav-link" to={item.para} end={item.para === "/painel"}>
                    {item.texto}
                  </NavLink>
                </li>
              ))}
              <li className="nav-item">
                <NavLink className="nav-link" to="/painel/conta">
                  Minha conta
                </NavLink>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/">
                  Ver a agenda
                </Link>
              </li>
            </ul>
            <span className="navbar-text me-3">{usuario?.nome}</span>
            <button type="button" className="btn btn-sm btn-outline-light" onClick={sair}>
              Sair
            </button>
          </div>
        </div>
      </nav>

      <main className="container py-4">
        <Outlet />
      </main>
    </>
  );
}
