import { useState } from "react";
import type { RelatorioParticipacao } from "../../api/tipos";
import { Campo } from "../../components/Campo";
import { Carregando } from "../../components/Carregando";
import { ErroDeBusca } from "../../components/ErroDeBusca";
import { useDados } from "../../hooks/useDados";
import { useFormulario } from "../../hooks/useFormulario";
import { formatarDataHora, paraCampos } from "../../util/formato";
import { validarPeriodo } from "../../util/validacoes";
import type { DadosDePeriodo } from "../../util/validacoes";

// do primeiro ao último dia do mês em que a página foi aberta, em Brasília
function mesAtual(): DadosDePeriodo {
  const hoje = paraCampos(new Date().toISOString()).data;
  const [ano, mes] = hoje.split("-").map(Number);
  const ultimoDia = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  return { de: `${hoje.slice(0, 8)}01`, ate: `${hoje.slice(0, 8)}${ultimoDia}` };
}

function caminhoDoRelatorio(periodo: DadosDePeriodo): string {
  const consulta = new URLSearchParams({
    de: `${periodo.de}T00:00:00-03:00`,
    ate: `${periodo.ate}T23:59:59-03:00`,
  });
  return `/relatorios/participacao?${consulta}`;
}

export function Relatorio() {
  const [periodo, setPeriodo] = useState(mesAtual);
  const { valores, erros, mudar, enviar } = useFormulario(periodo, validarPeriodo);
  const { dados, carregando, erro, recarregar } = useDados<RelatorioParticipacao>(
    caminhoDoRelatorio(periodo),
  );

  const aoGerar = enviar(async (escolhido) => setPeriodo(escolhido));

  return (
    <>
      <h1 className="h3">Relatório de participação</h1>

      <form className="row g-2 align-items-start mb-4" onSubmit={aoGerar} noValidate>
        <div className="col-6 col-md-3">
          <Campo
            rotulo="De"
            nome="de"
            tipo="date"
            valor={valores.de}
            aoMudar={(de) => mudar("de", de)}
            erro={erros.de}
          />
        </div>
        <div className="col-6 col-md-3">
          <Campo
            rotulo="Até"
            nome="ate"
            tipo="date"
            valor={valores.ate}
            aoMudar={(ate) => mudar("ate", ate)}
            erro={erros.ate}
          />
        </div>
        <div className="col-12 col-md-2 alinhado-ao-campo">
          <button type="submit" className="btn btn-primary w-100">
            Gerar
          </button>
        </div>
      </form>

      {erro && <ErroDeBusca mensagem={erro} aoTentarDeNovo={recarregar} />}
      {carregando && <Carregando />}
      {dados && !carregando && <Resultado relatorio={dados} />}
    </>
  );
}

function Resultado({ relatorio }: { relatorio: RelatorioParticipacao }) {
  const { atividades, totais } = relatorio;

  if (atividades.length === 0) {
    return <p>Nenhuma atividade neste período.</p>;
  }

  return (
    <>
      <dl className="row row-cols-2 row-cols-md-4 g-2 mb-4">
        <Numero rotulo="Atividades" valor={totais.atividades} />
        <Numero rotulo="Inscrições pelo site" valor={totais.peloSite} />
        <Numero rotulo="Inscrições pela equipe" valor={totais.pelaEquipe} />
        <Numero rotulo="Concluíram" valor={totais.concluintes} />
      </dl>

      <div className="table-responsive">
        <table className="table table-sm align-middle">
          <thead>
            <tr>
              <th scope="col">Atividade</th>
              <th scope="col" className="d-none d-md-table-cell">
                Data
              </th>
              <th scope="col" className="d-none d-md-table-cell text-end">
                Vagas
              </th>
              <th scope="col" className="text-end">
                Confirmadas
              </th>
              <th scope="col" className="d-none d-md-table-cell text-end">
                Em espera
              </th>
              <th scope="col" className="d-none d-md-table-cell text-end">
                Canceladas
              </th>
              <th scope="col" className="d-none d-md-table-cell text-end">
                Encontros
              </th>
              <th scope="col" className="d-none d-md-table-cell text-end">
                Média de presentes
              </th>
              <th scope="col" className="text-end">
                Concluíram
              </th>
            </tr>
          </thead>
          <tbody>
            {atividades.map((linha) => (
              <tr key={linha.atividadeId}>
                <th scope="row" className="fw-normal">
                  {linha.titulo}
                  {linha.status === "CANCELADA" && " (cancelada)"}
                </th>
                <td className="d-none d-md-table-cell">{formatarDataHora(linha.inicio)}</td>
                <td className="d-none d-md-table-cell text-end">{linha.vagas ?? "-"}</td>
                <td className="text-end">{linha.confirmadas}</td>
                <td className="d-none d-md-table-cell text-end">{linha.espera}</td>
                <td className="d-none d-md-table-cell text-end">{linha.canceladas}</td>
                <td className="d-none d-md-table-cell text-end">
                  {linha.encontrosRealizados} de {linha.encontros}
                </td>
                <td className="d-none d-md-table-cell text-end">
                  {linha.mediaPresentes === null
                    ? "-"
                    : linha.mediaPresentes.toLocaleString("pt-BR")}
                </td>
                <td className="text-end">{linha.concluintes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small">
        Na oficina, conclui quem esteve em pelo menos 75% dos encontros já realizados. No evento,
        quem teve a presença marcada.
      </p>
    </>
  );
}

function Numero({ rotulo, valor }: { rotulo: string; valor: number }) {
  return (
    <div className="col">
      <div className="border rounded p-2 h-100">
        <dt className="small fw-normal">{rotulo}</dt>
        <dd className="fs-4 fw-semibold mb-0">{valor}</dd>
      </div>
    </div>
  );
}
