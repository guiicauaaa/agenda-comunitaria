import type { Organizacao } from "../../api/tipos";
import { Alerta } from "../../components/Alerta";
import { Carregando } from "../../components/Carregando";
import { useDados } from "../../hooks/useDados";
import { formatarTelefone } from "../../util/formato";

export function Privacidade() {
  const { dados: organizacao, erro, recarregar } = useDados<Organizacao>("/publico/organizacao");

  if (erro) {
    return (
      <Alerta tipo="danger">
        {erro}{" "}
        <button type="button" className="btn btn-sm btn-outline-danger ms-2" onClick={recarregar}>
          Tentar de novo
        </button>
      </Alerta>
    );
  }

  if (!organizacao) return <Carregando />;

  const contato = organizacao.telefone
    ? `fale com a organização: ${formatarTelefone(organizacao.telefone)}.`
    : "fale com a organização.";

  return (
    <article className="col-lg-8 mx-auto">
      <h1 className="h3">Aviso de privacidade</h1>
      <p>Para fazer a sua inscrição, {organizacao.nome} pede o seu nome e o seu telefone.</p>
      <p>
        O nome vai para a lista de presença da atividade. O telefone serve para avisar você sobre
        mudança de data, cancelamento ou vaga que abriu na lista de espera. Não pedimos CPF,
        endereço nem e-mail.
      </p>
      <p>
        Só a equipe de {organizacao.nome} vê esses dados. Eles não são vendidos nem repassados a
        outras pessoas ou empresas. Os dados ficam guardados no serviço de hospedagem usado por este
        site.
      </p>
      <p>
        Os dados ficam guardados enquanto a organização usar a agenda. Você pode pedir para apagar a
        qualquer momento.
      </p>
      <p>
        Você pode cancelar a inscrição pelo endereço que recebeu ao se inscrever. Para corrigir ou
        apagar os seus dados, {contato}
      </p>
      <p>
        Se a inscrição for de criança ou adolescente, quem preenche é o pai, a mãe ou o responsável,
        com o telefone do responsável.
      </p>
    </article>
  );
}
