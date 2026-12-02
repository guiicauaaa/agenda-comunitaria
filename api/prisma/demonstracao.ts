import { periodoDosEncontros } from "../src/domain/Atividade";
import type { OrigemInscricao, StatusAtividade, StatusInscricao } from "../src/domain/tipos";
import type { PrismaClient } from "../src/generated/prisma/client";
import { gerarCodigo } from "../src/util/codigo";
import { gerarHash } from "../src/util/senha";
import { normalizar } from "../src/util/texto";

// dados fictícios para desenvolver e para apresentar o sistema.
// nomes inventados e telefones de uma faixa de exemplo: (62) 90000-0001 a (62) 90000-0040
const NOMES = [
  "Ana Beatriz Moura",
  "Bruno Henrique Dias",
  "Camila Ferraz",
  "Daniel Queiroz",
  "Elaine Pacheco",
  "Fábio Nogueira",
  "Gabriela Antunes",
  "Hugo Sampaio",
  "Isabela Rezende",
  "João Vitor Prado",
  "Karina Lobo",
  "Leandro Farias",
  "Marina Coelho",
  "Nathan Brito",
  "Olívia Tavares",
  "Paulo Sérgio Leal",
  "Quésia Barros",
  "Rafael Monteiro",
  "Sabrina Duarte",
  "Tiago Cardoso",
  "Úrsula Figueira",
  "Vinícius Rangel",
  "Wesley Aguiar",
  "Xênia Bastos",
  "Yasmin Portela",
  "Zeca Ramalho",
  "Alice Vidal",
  "Bernardo Sales",
  "Cecília Mattos",
  "Diego Furtado",
  "Estela Garcia",
  "Felipe Arruda",
  "Giovana Paiva",
  "Heitor Lacerda",
  "Ingrid Macedo",
  "Júlio César Pires",
  "Lorena Teles",
  "Mateus Guerra",
  "Noemi Assis",
  "Otávio Simões",
];

const CATEGORIAS = ["Música", "Artesanato", "Esporte", "Leitura", "Tecnologia", "Infantil"];

const HORA = 60 * 60 * 1000;
const MINUTO = 60 * 1000;

// instante em que o dia de hoje começou em Brasília (UTC-3, sem horário de verão)
function inicioDeHoje(): Date {
  const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(
    new Date(),
  );
  return new Date(`${hoje}T00:00:00-03:00`);
}

// encontro a tantos dias de hoje, no horário de Brasília. dias negativos ficam no passado
function encontro(dias: number, hora: number, duracaoEmHoras: number) {
  const inicio = new Date(inicioDeHoje().getTime() + dias * 24 * HORA + hora * HORA);
  return { inicio, fim: new Date(inicio.getTime() + duracaoEmHoras * HORA) };
}

type Pessoa = { status: StatusInscricao; origem?: OrigemInscricao };

type Atividade = {
  titulo: string;
  descricao: string;
  local: string;
  tipo: "OFICINA" | "EVENTO";
  vagas: number | null;
  status: StatusAtividade;
  categorias: string[];
  encontros: { inicio: Date; fim: Date }[];
  inscricoes: Pessoa[];
  // decide quem esteve em cada encontro que já aconteceu
  presente?: (pessoa: number, encontro: number) => boolean;
};

const confirmadas = (quantidade: number, origem: OrigemInscricao = "SITE"): Pessoa[] =>
  Array.from({ length: quantidade }, () => ({ status: "CONFIRMADA", origem }));

const emEspera = (quantidade: number): Pessoa[] =>
  Array.from({ length: quantidade }, () => ({ status: "ESPERA" }));

function atividades(): Atividade[] {
  const daquiAMeiaHora = new Date(Date.now() + 30 * MINUTO);

  return [
    {
      titulo: "Oficina de violão para iniciantes",
      descricao:
        "Quatro encontros para quem nunca tocou. Afinação, primeiros acordes e uma música inteira até o fim da oficina.\n\nTraga o seu violão, se tiver. Temos alguns para emprestar.",
      local: "Sala de música",
      tipo: "OFICINA",
      vagas: 12,
      status: "PUBLICADA",
      categorias: ["Música"],
      encontros: [
        encontro(-10, 19, 1.5),
        encontro(-3, 19, 1.5),
        encontro(4, 19, 1.5),
        encontro(11, 19, 1.5),
      ],
      inscricoes: [...confirmadas(6), ...confirmadas(2, "EQUIPE")],
      presente: (pessoa, numero) => (pessoa + numero) % 4 !== 0,
    },
    {
      titulo: "Oficina de crochê",
      descricao:
        "Três tardes para aprender os pontos básicos e terminar um porta-copos. O material é por conta da casa.",
      local: "Sala 2",
      tipo: "OFICINA",
      vagas: 6,
      status: "PUBLICADA",
      categorias: ["Artesanato"],
      encontros: [encontro(5, 14, 2), encontro(12, 14, 2), encontro(19, 14, 2)],
      inscricoes: [...confirmadas(6), ...emEspera(3)],
    },
    {
      titulo: "Roda de capoeira",
      descricao: "Roda aberta para todas as idades. Venha de roupa leve e traga água.",
      local: "Quadra coberta",
      tipo: "EVENTO",
      vagas: null,
      status: "PUBLICADA",
      categorias: ["Esporte", "Infantil"],
      encontros: [encontro(2, 9, 2)],
      inscricoes: confirmadas(15),
    },
    {
      titulo: "Informática básica: primeiro e-mail",
      descricao:
        "Dois encontros para criar uma conta de e-mail, enviar mensagem com anexo e reconhecer golpe.",
      local: "Laboratório",
      tipo: "OFICINA",
      vagas: 10,
      status: "PUBLICADA",
      categorias: ["Tecnologia"],
      encontros: [encontro(7, 15, 2), encontro(8, 15, 2)],
      inscricoes: [...confirmadas(4), { status: "CANCELADA" }],
    },
    {
      titulo: "Roda de leitura",
      descricao: "Leitura em voz alta de contos curtos, com conversa no final.",
      local: "Biblioteca",
      tipo: "EVENTO",
      vagas: null,
      status: "PUBLICADA",
      categorias: ["Leitura"],
      encontros: [encontro(10, 16, 1.5)],
      inscricoes: confirmadas(5),
    },
    {
      titulo: "Sarau da comunidade",
      descricao:
        "Música, poesia e microfone aberto. Quem quiser se apresentar dá o nome na chegada.",
      local: "Pátio",
      tipo: "EVENTO",
      vagas: null,
      status: "PUBLICADA",
      categorias: ["Música", "Leitura"],
      encontros: [encontro(14, 19, 3)],
      inscricoes: confirmadas(20),
    },
    {
      titulo: "Feira de trocas",
      descricao: "Traga roupas, livros e brinquedos em bom estado para trocar.",
      local: "Pátio",
      tipo: "EVENTO",
      vagas: null,
      status: "CANCELADA",
      categorias: ["Artesanato"],
      encontros: [encontro(20, 8, 4)],
      inscricoes: confirmadas(6),
    },
    {
      titulo: "Oficina de pipas",
      descricao: "Cada criança monta e leva a sua pipa. Material incluído.",
      local: "Quadra coberta",
      tipo: "OFICINA",
      vagas: 15,
      status: "RASCUNHO",
      categorias: ["Infantil"],
      encontros: [encontro(25, 9, 2)],
      inscricoes: [],
    },
    {
      titulo: "Oficina de percussão",
      descricao: "Três encontros de ritmos brasileiros com instrumentos da casa.",
      local: "Sala de música",
      tipo: "OFICINA",
      vagas: 10,
      status: "PUBLICADA",
      categorias: ["Música"],
      encontros: [encontro(-21, 15, 2), encontro(-14, 15, 2), encontro(-7, 15, 2)],
      inscricoes: [...confirmadas(10), ...emEspera(2)],
      presente: (pessoa, numero) => (pessoa * 3 + numero) % 5 !== 0,
    },
    {
      titulo: "Sarau de primavera",
      descricao: "Edição de primavera do sarau, com participação do coral.",
      local: "Pátio",
      tipo: "EVENTO",
      vagas: null,
      status: "PUBLICADA",
      categorias: ["Música", "Leitura"],
      encontros: [encontro(-14, 19, 3)],
      inscricoes: confirmadas(18),
      presente: (pessoa) => pessoa < 12,
    },
    {
      titulo: "Oficina de desenho",
      descricao: "Uma tarde de desenho de observação com lápis e carvão.",
      local: "Sala 2",
      tipo: "OFICINA",
      vagas: 8,
      status: "PUBLICADA",
      categorias: ["Artesanato", "Infantil"],
      // começa meia hora depois do seed: a chamada já abre na apresentação
      encontros: [{ inicio: daquiAMeiaHora, fim: new Date(daquiAMeiaHora.getTime() + 2 * HORA) }],
      inscricoes: confirmadas(5),
    },
  ];
}

export async function criarDemonstracao(prisma: PrismaClient): Promise<void> {
  // rodar o seed duas vezes não duplica nada
  if ((await prisma.atividade.count()) > 0) return;

  await prisma.organizacao.update({
    where: { id: 1 },
    data: {
      nome: "Coletivo Cultural Exemplo",
      descricao: "Oficinas e eventos gratuitos para a comunidade.",
      telefone: "62900000000",
      instagram: "coletivoexemplo",
      endereco: "Rua Exemplo, 100, Aparecida de Goiânia, GO",
    },
  });

  // na demonstração as duas contas entram direto, sem a troca de senha do primeiro acesso
  const emailDoAdmin = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  await prisma.usuario.update({ where: { email: emailDoAdmin }, data: { senhaProvisoria: false } });
  await prisma.usuario.upsert({
    where: { email: "operador@exemplo.com" },
    update: {},
    create: {
      nome: "Operador de Exemplo",
      email: "operador@exemplo.com",
      senhaHash: await gerarHash(process.env.ADMIN_SENHA ?? ""),
      perfil: "OPERADOR",
      senhaProvisoria: false,
    },
  });

  for (const nome of CATEGORIAS) {
    await prisma.categoria.upsert({ where: { nome }, update: {}, create: { nome } });
  }

  const agora = new Date();
  // cada atividade começa a lista de nomes num ponto diferente
  let primeiroNome = 0;

  for (const dados of atividades()) {
    const atividade = await prisma.atividade.create({
      data: {
        tipo: dados.tipo,
        titulo: dados.titulo,
        tituloBusca: normalizar(dados.titulo),
        descricao: dados.descricao,
        local: dados.local,
        vagas: dados.vagas,
        status: dados.status,
        ...periodoDosEncontros(dados.encontros),
        categorias: { connect: dados.categorias.map((nome) => ({ nome })) },
        encontros: { create: dados.encontros },
      },
      include: { encontros: { orderBy: { inicio: "asc" } } },
    });

    for (const [posicao, pessoa] of dados.inscricoes.entries()) {
      const indice = (primeiroNome + posicao) % NOMES.length;
      const nome = NOMES[indice];

      const inscricao = await prisma.inscricao.create({
        data: {
          codigo: gerarCodigo(),
          atividadeId: atividade.id,
          nome,
          nomeBusca: normalizar(nome),
          telefone: `629000000${String(indice + 1).padStart(2, "0")}`,
          status: pessoa.status,
          origem: pessoa.origem ?? "SITE",
        },
      });

      if (pessoa.status !== "CONFIRMADA" || !dados.presente) continue;

      // presença só nos encontros que já terminaram
      for (const [numero, realizado] of atividade.encontros.entries()) {
        if (realizado.fim <= agora && dados.presente(posicao, numero)) {
          await prisma.presenca.create({
            data: { inscricaoId: inscricao.id, encontroId: realizado.id },
          });
        }
      }
    }

    primeiroNome += 7;
  }

  console.log("Dados de demonstração criados.");
}
