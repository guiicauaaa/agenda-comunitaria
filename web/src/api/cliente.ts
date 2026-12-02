const URL_DA_API = import.meta.env.VITE_API_URL;

export const CHAVE_TOKEN = "agenda.token";
export const CHAVE_USUARIO = "agenda.usuario";

export class ErroApi extends Error {
  readonly status: number;
  readonly campos?: Record<string, string>;

  constructor(status: number, mensagem: string, campos?: Record<string, string>) {
    super(mensagem);
    this.status = status;
    this.campos = campos;
  }
}

type CorpoDeErro = { erro?: string; campos?: Record<string, string> };

async function pedir<T>(metodo: string, caminho: string, corpo?: unknown): Promise<T> {
  const token = localStorage.getItem(CHAVE_TOKEN);
  const headers: Record<string, string> = {};
  if (corpo !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let resposta: Response;
  try {
    resposta = await fetch(URL_DA_API + caminho, {
      method: metodo,
      headers,
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });
  } catch {
    throw new ErroApi(0, "Sem conexão. Confira a internet e tente de novo.");
  }

  if (!resposta.ok) {
    const falha = (await resposta.json().catch(() => null)) as CorpoDeErro | null;

    // token vencido ou inválido: a sessão acabou
    if (resposta.status === 401 && token) {
      localStorage.removeItem(CHAVE_TOKEN);
      localStorage.removeItem(CHAVE_USUARIO);
      window.location.assign("/entrar");
    }

    throw new ErroApi(
      resposta.status,
      falha?.erro ?? "Algo deu errado. Tente de novo.",
      falha?.campos,
    );
  }

  // 204 não tem corpo
  if (resposta.status === 204) return undefined as T;

  return (await resposta.json()) as T;
}

export const api = {
  get: <T>(caminho: string) => pedir<T>("GET", caminho),
  post: <T>(caminho: string, corpo?: unknown) => pedir<T>("POST", caminho, corpo),
  put: <T>(caminho: string, corpo?: unknown) => pedir<T>("PUT", caminho, corpo),
  patch: <T>(caminho: string, corpo?: unknown) => pedir<T>("PATCH", caminho, corpo),
  del: (caminho: string) => pedir<void>("DELETE", caminho),
};
