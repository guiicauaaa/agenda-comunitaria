import {
  type Atividade,
  type DadosAtividade,
  montarAtividade,
  periodoDosEncontros,
} from "../../src/domain/Atividade";
import type {
  NovaAtividade,
  Paginado,
  StatusAtividade,
  TipoAtividade,
} from "../../src/domain/tipos";
import type { FiltroAtividades, IAtividadeRepository } from "../../src/repositories/interfaces";
import { normalizar } from "../../src/util/texto";

type Registro = { tipo: TipoAtividade; vagas: number | null; dados: DadosAtividade };

export class AtividadeRepositoryFake implements IAtividadeRepository {
  private registros: Registro[] = [];
  private proximoId = 1;
  private proximoEncontroId = 1;

  async listar(filtro: FiltroAtividades): Promise<Paginado<Atividade>> {
    const busca = normalizar(filtro.busca ?? "");
    const sentido = filtro.ordem === "asc" ? 1 : -1;

    const encontradas = this.registros
      .filter(({ dados }) => !filtro.status || dados.status === filtro.status)
      .filter(({ dados }) => normalizar(dados.titulo).includes(busca))
      .filter(
        ({ dados }) =>
          !filtro.categoriaId || dados.categorias.some(({ id }) => id === filtro.categoriaId),
      )
      .filter(({ dados }) => !filtro.terminaDepoisDe || dados.fim > filtro.terminaDepoisDe)
      .filter(({ dados }) => !filtro.terminaAte || dados.fim <= filtro.terminaAte)
      .sort(
        (a, b) =>
          sentido *
          (a.dados.inicio.getTime() - b.dados.inicio.getTime() || a.dados.id - b.dados.id),
      );

    const comeco = (filtro.pagina - 1) * filtro.tamanho;
    return {
      itens: encontradas.slice(comeco, comeco + filtro.tamanho).map(montar),
      total: encontradas.length,
      pagina: filtro.pagina,
      tamanho: filtro.tamanho,
    };
  }

  async listarDoPeriodo(de: Date, ate: Date): Promise<Atividade[]> {
    return this.registros
      .filter(({ dados }) => dados.status !== "RASCUNHO")
      .filter(({ dados }) => dados.inicio >= de && dados.inicio <= ate)
      .sort((a, b) => a.dados.inicio.getTime() - b.dados.inicio.getTime())
      .map(montar);
  }

  async buscarPorId(id: number): Promise<Atividade | null> {
    const registro = this.registros.find(({ dados }) => dados.id === id);
    return registro ? montar(registro) : null;
  }

  // em memória não há disputa: travar é só buscar
  travar(id: number): Promise<Atividade | null> {
    return this.buscarPorId(id);
  }

  async criar(dados: NovaAtividade): Promise<Atividade> {
    const registro: Registro = {
      tipo: dados.tipo,
      vagas: dados.vagas,
      dados: { id: this.proximoId++, status: "RASCUNHO", ...this.camposDe(dados) },
    };
    this.registros.push(registro);
    return montar(registro);
  }

  async atualizar(id: number, dados: NovaAtividade): Promise<Atividade> {
    const registro = this.registroDe(id);
    registro.vagas = dados.vagas;
    registro.dados = { id, status: registro.dados.status, ...this.camposDe(dados) };
    return montar(registro);
  }

  async mudarStatus(id: number, status: StatusAtividade): Promise<Atividade> {
    const registro = this.registroDe(id);
    registro.dados = { ...registro.dados, status };
    return montar(registro);
  }

  async excluir(id: number): Promise<void> {
    this.registros = this.registros.filter(({ dados }) => dados.id !== id);
  }

  private camposDe(dados: NovaAtividade) {
    const encontros = dados.encontros
      .map(({ id, inicio, fim }) => ({ id: id ?? this.proximoEncontroId++, inicio, fim }))
      .sort((a, b) => a.inicio.getTime() - b.inicio.getTime());

    return {
      titulo: dados.titulo,
      descricao: dados.descricao,
      local: dados.local,
      ...periodoDosEncontros(encontros),
      categorias: dados.categoriaIds.map((id) => ({ id, nome: `Categoria ${id}` })),
      encontros,
    };
  }

  private registroDe(id: number): Registro {
    const registro = this.registros.find(({ dados }) => dados.id === id);
    if (!registro) throw new Error(`Atividade ${id} não existe no repositório de teste.`);
    return registro;
  }
}

function montar({ tipo, dados, vagas }: Registro): Atividade {
  return montarAtividade(tipo, dados, vagas);
}
