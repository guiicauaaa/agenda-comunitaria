import { Link } from "react-router";

export function NaoEncontrada() {
  return (
    <div className="py-5 text-center">
      <h1 className="h3">Página não encontrada.</h1>
      <Link to="/">Ver a agenda</Link>
    </div>
  );
}
