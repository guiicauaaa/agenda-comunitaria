import { Link, Navigate, Outlet, useLocation } from "react-router";
import type { Perfil } from "../api/tipos";
import { Alerta } from "../components/Alerta";
import { useAuth } from "../hooks/useAuth";

type Props = { perfil?: Perfil };

// envolve as rotas do painel. com a prop perfil, só deixa passar quem tem aquele perfil
export function RotaProtegida({ perfil }: Props) {
  const { usuario } = useAuth();
  const { pathname } = useLocation();

  if (!usuario) {
    return <Navigate to="/entrar" replace />;
  }

  // quem ainda está com a senha provisória só vê a tela de troca de senha
  if (usuario.senhaProvisoria && pathname !== "/painel/conta") {
    return <Navigate to="/painel/conta" replace />;
  }

  if (perfil && usuario.perfil !== perfil) {
    return (
      <Alerta tipo="warning">
        Você não tem acesso a esta página. <Link to="/painel">Voltar ao painel</Link>
      </Alerta>
    );
  }

  return <Outlet />;
}
