// minúsculas, sem acento e com um espaço só entre as palavras.
// "João  Silva" e "joao silva" viram o mesmo texto
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

export function soDigitos(texto: string): string {
  return texto.replace(/\D/g, "");
}
