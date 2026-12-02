import { Route, Routes } from "react-router";
import { RotaProtegida } from "./auth/RotaProtegida";
import { LayoutPainel } from "./components/LayoutPainel";
import { LayoutPublico } from "./components/LayoutPublico";
import { AtividadeForm } from "./pages/painel/AtividadeForm";
import { Atividades } from "./pages/painel/Atividades";
import { Chamada } from "./pages/painel/Chamada";
import { Configuracoes } from "./pages/painel/Configuracoes";
import { Conta } from "./pages/painel/Conta";
import { Inscricoes } from "./pages/painel/Inscricoes";
import { Relatorio } from "./pages/painel/Relatorio";
import { Usuarios } from "./pages/painel/Usuarios";
import { Agenda } from "./pages/publico/Agenda";
import { AtividadeDetalhe } from "./pages/publico/AtividadeDetalhe";
import { Entrar } from "./pages/publico/Entrar";
import { MinhaInscricao } from "./pages/publico/MinhaInscricao";
import { NaoEncontrada } from "./pages/publico/NaoEncontrada";
import { Privacidade } from "./pages/publico/Privacidade";

export function App() {
  return (
    <Routes>
      {/* parte pública, sem login */}
      <Route element={<LayoutPublico />}>
        <Route index element={<Agenda />} />
        <Route path="atividades/:id" element={<AtividadeDetalhe />} />
        <Route path="inscricao/:codigo" element={<MinhaInscricao />} />
        <Route path="privacidade" element={<Privacidade />} />
        <Route path="entrar" element={<Entrar />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>

      {/* painel: qualquer pessoa da equipe logada */}
      <Route element={<RotaProtegida />}>
        <Route path="painel" element={<LayoutPainel />}>
          <Route index element={<Atividades />} />
          <Route path="atividades/:id" element={<Inscricoes />} />
          <Route path="atividades/:id/chamada" element={<Chamada />} />
          <Route path="conta" element={<Conta />} />

          {/* só o administrador */}
          <Route element={<RotaProtegida perfil="ADMIN" />}>
            <Route path="atividades/nova" element={<AtividadeForm />} />
            <Route path="atividades/:id/editar" element={<AtividadeForm />} />
            <Route path="relatorio" element={<Relatorio />} />
            <Route path="configuracoes" element={<Configuracoes />} />
            <Route path="usuarios" element={<Usuarios />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
