import type { Perfil, TipoAtividade } from "../api/tipos";
import type { Erros } from "../hooks/useFormulario";
import { soDigitos } from "./formato";

// as regras e as mensagens repetem as da API, para a pessoa ver o erro sem esperar a resposta.
// quem decide de verdade continua sendo a API

function foraDoTamanho(texto: string, minimo: number, maximo: number): boolean {
  const tamanho = texto.trim().length;
  return tamanho < minimo || tamanho > maximo;
}

function telefoneInvalido(telefone: string): boolean {
  let digitos = soDigitos(telefone);
  if (digitos.length >= 12 && digitos.startsWith("55")) digitos = digitos.slice(2);
  return digitos.length !== 10 && digitos.length !== 11;
}

function senhaInvalida(senha: string): boolean {
  return senha.length < 8 || senha.length > 72;
}

export type DadosDeInscricao = { nome: string; telefone: string; aceite: boolean };

export function validarInscricao(valores: DadosDeInscricao, comAceite: boolean) {
  const erros: Erros<DadosDeInscricao> = {};
  if (foraDoTamanho(valores.nome, 3, 80)) erros.nome = "Informe o nome de quem vai participar.";
  if (telefoneInvalido(valores.telefone)) erros.telefone = "Informe o telefone com DDD.";
  if (comAceite && !valores.aceite) erros.aceite = "Marque que você leu o aviso de privacidade.";
  return erros;
}

export type DadosDeLogin = { email: string; senha: string };

export function validarLogin(valores: DadosDeLogin) {
  const erros: Erros<DadosDeLogin> = {};
  if (!/^\S+@\S+\.\S+$/.test(valores.email.trim())) erros.email = "Informe um e-mail válido.";
  if (!valores.senha) erros.senha = "Informe a senha.";
  return erros;
}

export type DadosDeSenha = { senhaAtual: string; novaSenha: string; repetir: string };

export function validarSenha(valores: DadosDeSenha) {
  const erros: Erros<DadosDeSenha> = {};
  if (!valores.senhaAtual) erros.senhaAtual = "Informe a senha atual.";
  if (senhaInvalida(valores.novaSenha)) {
    erros.novaSenha = "A senha precisa ter de 8 a 72 caracteres.";
  }
  if (valores.repetir !== valores.novaSenha) erros.repetir = "As senhas não são iguais.";
  return erros;
}

export type DadosDeUsuario = {
  nome: string;
  email: string;
  perfil: Perfil;
  ativo: boolean;
  senha: string;
};

// na edição a senha é opcional: só vale a regra quando o campo vem preenchido
export function validarUsuario(valores: DadosDeUsuario, editando: boolean) {
  const erros: Erros<DadosDeUsuario> = {};
  if (foraDoTamanho(valores.nome, 3, 80)) erros.nome = "Informe o nome.";
  if (!editando && !/^\S+@\S+\.\S+$/.test(valores.email.trim())) {
    erros.email = "Informe um e-mail válido.";
  }
  if ((!editando || valores.senha) && senhaInvalida(valores.senha)) {
    erros.senha = "A senha precisa ter de 8 a 72 caracteres.";
  }
  return erros;
}

export type DadosDeOrganizacao = {
  nome: string;
  descricao: string;
  telefone: string;
  instagram: string;
  endereco: string;
};

export function validarOrganizacao(valores: DadosDeOrganizacao) {
  const erros: Erros<DadosDeOrganizacao> = {};
  if (foraDoTamanho(valores.nome, 2, 80)) erros.nome = "Informe o nome da organização.";
  if (valores.descricao.trim().length > 500) {
    erros.descricao = "A descrição pode ter até 500 caracteres.";
  }
  if (valores.telefone.trim() && telefoneInvalido(valores.telefone)) {
    erros.telefone = "Informe o telefone com DDD.";
  }
  if (!/^@?[A-Za-z0-9._]{0,30}$/.test(valores.instagram.trim())) {
    erros.instagram = "Informe só o nome do perfil, sem @.";
  }
  if (valores.endereco.trim().length > 160) {
    erros.endereco = "O endereço pode ter até 160 caracteres.";
  }
  return erros;
}

export type DadosDeCategoria = { nome: string };

export function validarCategoria(valores: DadosDeCategoria) {
  const erros: Erros<DadosDeCategoria> = {};
  if (foraDoTamanho(valores.nome, 2, 40)) erros.nome = "Informe o nome da categoria.";
  return erros;
}

// no formulário cada encontro tem uma data, a hora de início e a hora de fim
export type EncontroDoFormulario = { id?: number; data: string; inicio: string; fim: string };

export type DadosDeAtividade = {
  tipo: TipoAtividade;
  titulo: string;
  descricao: string;
  local: string;
  vagas: string;
  categoriaIds: number[];
  encontros: EncontroDoFormulario[];
};

export function validarAtividade(valores: DadosDeAtividade) {
  const erros: Erros<DadosDeAtividade> = {};
  if (foraDoTamanho(valores.titulo, 3, 100)) erros.titulo = "Informe o título.";
  if (foraDoTamanho(valores.descricao, 1, 2000)) erros.descricao = "Descreva a atividade.";
  if (foraDoTamanho(valores.local, 2, 120)) erros.local = "Informe o local.";

  // as vagas só existem na oficina
  if (valores.tipo === "OFICINA") {
    const vagas = Number(valores.vagas);
    if (!valores.vagas || !Number.isInteger(vagas) || vagas < 1 || vagas > 500) {
      erros.vagas = "Informe quantas vagas a oficina tem, de 1 a 500.";
    }
  }

  if (valores.encontros.some((encontro) => !encontro.data || !encontro.inicio || !encontro.fim)) {
    erros.encontros = "Informe a data e a hora de cada encontro.";
  } else if (valores.encontros.some((encontro) => encontro.fim <= encontro.inicio)) {
    erros.encontros = "Em cada encontro, o fim precisa ser depois do início.";
  }

  if (valores.categoriaIds.length > 5) erros.categoriaIds = "Escolha até 5 categorias.";
  return erros;
}

export type DadosDePeriodo = { de: string; ate: string };

export function validarPeriodo(valores: DadosDePeriodo) {
  const erros: Erros<DadosDePeriodo> = {};
  if (!valores.de) erros.de = "Informe o período.";
  if (!valores.ate) erros.ate = "Informe o período.";
  else if (valores.de && valores.ate < valores.de) {
    erros.ate = "O fim do período precisa ser depois do início.";
  }
  return erros;
}
