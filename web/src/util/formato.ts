// recebe 10 ou 11 dígitos e devolve (62) 90000-0000 ou (62) 3000-0000
export function formatarTelefone(telefone: string): string {
  const ddd = telefone.slice(0, 2);
  const inicio = telefone.slice(2, -4);
  const fim = telefone.slice(-4);
  return `(${ddd}) ${inicio}-${fim}`;
}

export function linkWhatsApp(telefone: string, texto?: string): string {
  const link = `https://wa.me/55${telefone}`;
  return texto ? `${link}?text=${encodeURIComponent(texto)}` : link;
}
