import { randomBytes } from "node:crypto";

// sem 0, O, 1 e I, que se confundem quando o código é ditado por telefone
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const TAMANHO = 10;

// código que a pessoa recebe ao se inscrever, para consultar e cancelar sem login
export function gerarCodigo(): string {
  let codigo = "";
  for (const byte of randomBytes(TAMANHO)) {
    codigo += ALFABETO[byte % ALFABETO.length];
  }
  return codigo;
}
