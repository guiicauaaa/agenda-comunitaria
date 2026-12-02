import { useCallback, useEffect, useState } from "react";
import { api, ErroApi } from "../api/cliente";

type Resposta<T> = {
  caminho: string;
  tentativa: number;
  dados: T | null;
  erro: string | null;
};

// busca um recurso da API e devolve os três estados da tela: carregando, erro e dados.
// caminho nulo não busca nada
export function useDados<T>(caminho: string | null) {
  const [resposta, setResposta] = useState<Resposta<T> | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    if (caminho === null) return;

    let vale = true;

    api
      .get<T>(caminho)
      .then((dados) => {
        if (vale) setResposta({ caminho, tentativa, dados, erro: null });
      })
      .catch((falha: unknown) => {
        const erro = falha instanceof ErroApi ? falha.message : "Algo deu errado. Tente de novo.";
        if (vale) setResposta({ caminho, tentativa, dados: null, erro });
      });

    // se o caminho mudar antes de a resposta chegar, a resposta antiga é descartada
    return () => {
      vale = false;
    };
  }, [caminho, tentativa]);

  const recarregar = useCallback(() => setTentativa((atual) => atual + 1), []);

  // a resposta guardada só serve se for do caminho pedido agora.
  // ao recarregar o mesmo caminho, os dados antigos ficam na tela até os novos chegarem
  const doCaminho = resposta !== null && resposta.caminho === caminho;
  const carregando = caminho !== null && !(doCaminho && resposta.tentativa === tentativa);

  return {
    dados: doCaminho ? resposta.dados : null,
    carregando,
    erro: doCaminho && !carregando ? resposta.erro : null,
    recarregar,
  };
}
