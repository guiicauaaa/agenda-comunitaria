import { useEffect, useState } from "react";

export function Carregando() {
  const [demorando, setDemorando] = useState(false);

  // a hospedagem gratuita desliga a API quando ninguém usa, e a primeira visita demora
  useEffect(() => {
    const espera = setTimeout(() => setDemorando(true), 4000);
    return () => clearTimeout(espera);
  }, []);

  return (
    <div className="d-flex align-items-center gap-2 py-4" role="status">
      <span className="spinner-border spinner-border-sm text-primary" aria-hidden="true"></span>
      <span>
        {demorando ? "O servidor está acordando. Isso pode levar até um minuto." : "Carregando..."}
      </span>
    </div>
  );
}
