import { rateLimit } from "express-rate-limit";

const DEZ_MINUTOS = 10 * 60 * 1000;

// limite por IP para as rotas que qualquer pessoa pode chamar (login e inscrição pelo site).
// sem ele, um robô consegue lotar uma oficina ou testar senhas sem parar
export function limitarPedidos(maximo: number) {
  return rateLimit({
    windowMs: DEZ_MINUTOS,
    limit: maximo,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === "test",
    message: { erro: "Muitas tentativas. Espere alguns minutos e tente de novo." },
  });
}
