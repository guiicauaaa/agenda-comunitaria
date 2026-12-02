import type { AtividadeSaida, EncontroSaida } from "../api/tipos";

// o site mostra tudo no horário de Brasília, seja qual for o fuso do aparelho.
// Goiás não tem horário de verão, então o deslocamento é fixo
const FUSO = "America/Sao_Paulo";
const DESLOCAMENTO = "-03:00";

const dataEHora = new Intl.DateTimeFormat("pt-BR", {
  timeZone: FUSO,
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

const diaDaSemanaEData = new Intl.DateTimeFormat("pt-BR", {
  timeZone: FUSO,
  weekday: "short",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const dataCurta = new Intl.DateTimeFormat("pt-BR", {
  timeZone: FUSO,
  day: "2-digit",
  month: "2-digit",
});

const hora = new Intl.DateTimeFormat("pt-BR", {
  timeZone: FUSO,
  hour: "2-digit",
  minute: "2-digit",
});

const partes = new Intl.DateTimeFormat("pt-BR", {
  timeZone: FUSO,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

// "sáb., 5 de dez., 14:00"
export function formatarDataHora(iso: string): string {
  return dataEHora.format(new Date(iso));
}

// "sáb., 05/12/2026, das 14:00 às 16:00"
export function formatarEncontro(encontro: { inicio: string; fim: string }): string {
  const inicio = new Date(encontro.inicio);
  const fim = new Date(encontro.fim);
  return `${diaDaSemanaEData.format(inicio)}, das ${hora.format(inicio)} às ${hora.format(fim)}`;
}

// "30/11 às 14:02"
export function formatarMomento(iso: string): string {
  const momento = new Date(iso);
  return `${dataCurta.format(momento)} às ${hora.format(momento)}`;
}

// separa um instante em data e hora de Brasília, no formato dos campos date e time
export function paraCampos(iso: string): { data: string; hora: string } {
  const valor: Record<string, string> = {};
  for (const parte of partes.formatToParts(new Date(iso))) {
    valor[parte.type] = parte.value;
  }
  return {
    data: `${valor.year}-${valor.month}-${valor.day}`,
    hora: `${valor.hour}:${valor.minute}`,
  };
}

// junta a data e a hora digitadas (em Brasília) num texto ISO com fuso, como a API pede
export function paraIso(data: string, horario: string): string {
  return `${data}T${horario}:00${DESLOCAMENTO}`;
}

export function soDigitos(texto: string): string {
  return texto.replace(/\D/g, "");
}

// recebe 10 ou 11 dígitos e devolve (62) 90000-0000 ou (62) 3000-0000
export function formatarTelefone(telefone: string): string {
  const ddd = telefone.slice(0, 2);
  const inicio = telefone.slice(2, -4);
  const fim = telefone.slice(-4);
  return `(${ddd}) ${inicio}-${fim}`;
}

// aplica a máscara enquanto a pessoa digita
export function mascararTelefone(texto: string): string {
  const digitos = soDigitos(texto).slice(0, 11);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  if (digitos.length <= 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

export function linkWhatsApp(telefone: string, texto?: string): string {
  const link = `https://wa.me/55${telefone}`;
  return texto ? `${link}?text=${encodeURIComponent(texto)}` : link;
}

// situação das vagas, igual no cartão da agenda e na página da atividade
export function textoDasVagas(atividade: AtividadeSaida): string {
  if (!atividade.inscricoesAbertas) return "Inscrições pelo site encerradas";
  if (atividade.vagasLivres === null) return "Entrada livre";
  if (atividade.vagasLivres === 0) return "Lista de espera";
  if (atividade.vagasLivres === 1) return "1 vaga";
  return `${atividade.vagasLivres} vagas`;
}

// o encontro de hoje ou o próximo. depois do último, continua valendo o último.
// os encontros vêm em ordem de data, então o da vez é o primeiro que ainda não foi realizado
export function encontroDaVez(atividade: AtividadeSaida): {
  numero: number;
  encontro: EncontroSaida;
} {
  const posicao = Math.min(atividade.encontrosRealizados, atividade.encontros.length - 1);
  return { numero: posicao + 1, encontro: atividade.encontros[posicao] };
}

// "sáb., 5 de dez., 19:00" e, na oficina com vários encontros, "(3º de 4 encontros)"
export function quandoAcontece(atividade: AtividadeSaida): string {
  const { numero, encontro } = encontroDaVez(atividade);
  const total = atividade.encontros.length;
  const data = formatarDataHora(encontro.inicio);
  return total > 1 ? `${data} (${numero}º de ${total} encontros)` : data;
}

export function plural(quantidade: number, singular: string, variasPalavras: string): string {
  return `${quantidade} ${quantidade === 1 ? singular : variasPalavras}`;
}
