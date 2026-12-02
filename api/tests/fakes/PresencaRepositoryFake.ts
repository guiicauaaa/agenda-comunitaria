import type { IPresencaRepository } from "../../src/repositories/interfaces";

type Presenca = { inscricaoId: number; encontroId: number };

export class PresencaRepositoryFake implements IPresencaRepository {
  private presencas: Presenca[] = [];

  async marcar(inscricaoId: number, encontroId: number): Promise<void> {
    await this.desmarcar(inscricaoId, encontroId);
    this.presencas.push({ inscricaoId, encontroId });
  }

  async desmarcar(inscricaoId: number, encontroId: number): Promise<void> {
    this.presencas = this.presencas.filter(
      (presenca) => presenca.inscricaoId !== inscricaoId || presenca.encontroId !== encontroId,
    );
  }

  async listarDoEncontro(encontroId: number): Promise<number[]> {
    return this.presencas
      .filter((presenca) => presenca.encontroId === encontroId)
      .map((presenca) => presenca.inscricaoId);
  }

  async contarPorInscricao(inscricaoIds: number[]): Promise<Map<number, number>> {
    const contagem = new Map<number, number>();
    for (const { inscricaoId } of this.presencas) {
      if (inscricaoIds.includes(inscricaoId)) {
        contagem.set(inscricaoId, (contagem.get(inscricaoId) ?? 0) + 1);
      }
    }
    return contagem;
  }

  async existeNosEncontros(encontroIds: number[]): Promise<boolean> {
    return this.presencas.some((presenca) => encontroIds.includes(presenca.encontroId));
  }
}
