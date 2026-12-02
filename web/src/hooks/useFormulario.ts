import { useState } from "react";
import type { FormEvent } from "react";
import { ErroApi } from "../api/cliente";

export type Erros<T> = Partial<Record<keyof T, string>>;

// guarda os valores de um formulário, valida ao enviar e mostra os erros da API.
// os nomes dos campos são os mesmos da API, então o erro de cada campo cai no lugar certo
export function useFormulario<T extends object>(inicial: T, validar: (valores: T) => Erros<T>) {
  const [valores, setValores] = useState(inicial);
  const [erros, setErros] = useState<Erros<T>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  function mudar<K extends keyof T>(campo: K, valor: T[K]) {
    setValores((atuais) => ({ ...atuais, [campo]: valor }));
  }

  function enviar(acao: (valores: T) => Promise<void>) {
    return async (evento: FormEvent) => {
      evento.preventDefault();

      const encontrados = validar(valores);
      setErros(encontrados);
      setErroGeral(null);
      if (Object.keys(encontrados).length > 0) return;

      setEnviando(true);
      try {
        await acao(valores);
      } catch (falha) {
        if (falha instanceof ErroApi && falha.campos) {
          setErros(falha.campos as Erros<T>);
        } else {
          setErroGeral(
            falha instanceof ErroApi ? falha.message : "Algo deu errado. Tente de novo.",
          );
        }
      } finally {
        setEnviando(false);
      }
    };
  }

  return { valores, erros, erroGeral, enviando, mudar, definir: setValores, enviar };
}
