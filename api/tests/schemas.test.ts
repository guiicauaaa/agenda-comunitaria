import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import { atividadeSchema, filtroInternoSchema } from "../src/schemas/atividade";
import { telefoneSchema } from "../src/schemas/comum";
import { inscricaoSiteSchema } from "../src/schemas/inscricao";
import { organizacaoSchema } from "../src/schemas/organizacao";
import { periodoSchema } from "../src/schemas/relatorio";
import { loginSchema, novoUsuarioSchema } from "../src/schemas/usuario";

const sabado = { inicio: "2026-12-05T14:00:00-03:00", fim: "2026-12-05T16:00:00-03:00" };
const oficina = {
  tipo: "OFICINA",
  titulo: "Oficina de violão",
  descricao: "Aulas para quem nunca tocou.",
  local: "Sala 1",
  vagas: 12,
  encontros: [sabado],
};
const evento = { ...oficina, tipo: "EVENTO", titulo: "Sarau da comunidade" };

// a primeira mensagem de cada campo, como o tratarErros devolve
function mensagens(schema: { parse: (valor: unknown) => unknown }, valor: unknown) {
  try {
    schema.parse(valor);
    return {};
  } catch (erro) {
    if (!(erro instanceof ZodError)) throw erro;
    const campos: Record<string, string> = {};
    for (const issue of erro.issues) campos[String(issue.path[0])] ??= issue.message;
    return campos;
  }
}

describe("schemas", () => {
  it("aceita telefone com máscara e recusa telefone sem DDD", () => {
    expect(telefoneSchema.parse("(62) 90000-0001")).toBe("62900000001");
    expect(telefoneSchema.parse("+55 62 3000-0001")).toBe("6230000001");
    expect(telefoneSchema.safeParse("90000-0001").success).toBe(false);
  });

  it("guarda o e-mail em minúsculas e sem espaço nas pontas", () => {
    const dados = loginSchema.parse({ email: "  Ana@Exemplo.COM ", senha: "x" });

    expect(dados.email).toBe("ana@exemplo.com");
  });

  it("recusa senha fora do tamanho de 8 a 72 caracteres", () => {
    const usuario = { nome: "Ana Souza", email: "ana@exemplo.com", perfil: "OPERADOR" };

    expect(novoUsuarioSchema.safeParse({ ...usuario, senha: "curta" }).success).toBe(false);
    expect(novoUsuarioSchema.safeParse({ ...usuario, senha: "a".repeat(73) }).success).toBe(false);
    expect(novoUsuarioSchema.safeParse({ ...usuario, senha: "senha-boa" }).success).toBe(true);
  });

  it("tira o @ do Instagram e aceita os campos opcionais da organização vazios", () => {
    const dados = organizacaoSchema.parse({ nome: "Casa de Cultura", instagram: "@casa.cultura" });

    expect(dados).toEqual({
      nome: "Casa de Cultura",
      descricao: "",
      telefone: "",
      instagram: "casa.cultura",
      endereco: "",
    });
  });

  it("recusa oficina sem vagas", () => {
    expect(mensagens(atividadeSchema, { ...oficina, vagas: undefined })).toEqual({
      vagas: "Informe quantas vagas a oficina tem, de 1 a 500.",
    });
    expect(mensagens(atividadeSchema, { ...oficina, vagas: 0 })).toHaveProperty("vagas");
  });

  it("recusa encontro com fim antes do início e atividade sem encontro", () => {
    const invertido = { inicio: sabado.fim, fim: sabado.inicio };

    expect(mensagens(atividadeSchema, { ...oficina, encontros: [invertido] })).toEqual({
      encontros: "Em cada encontro, o fim precisa ser depois do início.",
    });
    expect(mensagens(atividadeSchema, { ...oficina, encontros: [] })).toEqual({
      encontros: "Informe ao menos um encontro.",
    });
  });

  it("o evento tem um encontro só e sai sem vagas", () => {
    const dados = atividadeSchema.parse(evento);

    expect(dados.vagas).toBeNull();
    expect(dados.encontros[0].inicio).toEqual(new Date("2026-12-05T17:00:00.000Z"));
    expect(mensagens(atividadeSchema, { ...evento, encontros: [sabado, sabado] })).toEqual({
      encontros: "O evento tem um encontro só.",
    });
  });

  it("a inscrição pelo site exige o aceite e arruma o nome", () => {
    const pessoa = { nome: "  Ana   Souza ", telefone: "(62) 90000-0001" };

    expect(mensagens(inscricaoSiteSchema, pessoa)).toEqual({
      aceite: "Marque que você leu o aviso de privacidade.",
    });
    expect(inscricaoSiteSchema.parse({ ...pessoa, aceite: true })).toEqual({
      nome: "Ana Souza",
      telefone: "62900000001",
      aceite: true,
    });
  });

  it("na consulta, parâmetro vazio vale como ausente", () => {
    const filtro = filtroInternoSchema.parse({ busca: "", status: "", quando: "", pagina: "2" });

    expect(filtro).toEqual({ pagina: 2, tamanho: 10, quando: "proximas" });
    expect(mensagens(filtroInternoSchema, { status: "ARQUIVADA", tamanho: "500" })).toEqual({
      status: "Filtro inválido.",
      tamanho: "Tamanho de página inválido.",
    });
  });

  it("o período do relatório precisa terminar depois de começar", () => {
    const invertido = { de: "2026-12-31T23:59:59-03:00", ate: "2026-12-01T00:00:00-03:00" };

    expect(mensagens(periodoSchema, invertido)).toEqual({
      ate: "O fim do período precisa ser depois do início.",
    });
    expect(mensagens(periodoSchema, {})).toEqual({
      de: "Informe o período.",
      ate: "Informe o período.",
    });
  });
});
