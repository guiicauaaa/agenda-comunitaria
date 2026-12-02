import type { ReactNode } from "react";

type Props = {
  tipo: "success" | "danger" | "warning" | "info" | "secondary";
  children: ReactNode;
};

export function Alerta({ tipo, children }: Props) {
  return (
    <div className={`alert alert-${tipo}`} role="alert">
      {children}
    </div>
  );
}
