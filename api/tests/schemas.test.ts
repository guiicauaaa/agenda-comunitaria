import { describe, expect, it } from "vitest";
import { telefoneSchema } from "../src/schemas/comum";
import { organizacaoSchema } from "../src/schemas/organizacao";
import { loginSchema, novoUsuarioSchema } from "../src/schemas/usuario";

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
});
