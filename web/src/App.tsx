import { Route, Routes } from "react-router";
import { LayoutPublico } from "./components/LayoutPublico";
import { NaoEncontrada } from "./pages/publico/NaoEncontrada";
import { Privacidade } from "./pages/publico/Privacidade";

export function App() {
  return (
    <Routes>
      <Route element={<LayoutPublico />}>
        <Route path="/privacidade" element={<Privacidade />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  );
}
