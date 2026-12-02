# Publicação

O sistema tem três partes: o banco (PostgreSQL), a API (pasta `api/`) e o site (pasta `web/`). Este guia mostra dois caminhos para colocar tudo no ar:

1. em planos gratuitos na internet, com Neon, Render e Vercel;
2. num computador da organização, com Docker.

O backup de cada caminho está em [backup.md](backup.md).

## Caminho 1: planos gratuitos

| Parte | Serviço | O que o repositório já traz |
|---|---|---|
| Banco | Neon | Nada. É só criar o projeto |
| API | Render | `render.yaml` na raiz |
| Site | Vercel | `web/vercel.json` |

O banco fica no Neon porque o PostgreSQL gratuito da Render é apagado depois de 30 dias.

### 1. Banco no Neon

1. Crie a conta em neon.com e um projeto com PostgreSQL 17, na região **AWS US East 1 (N. Virginia)**. É a região mais perto de onde a API fica. O Neon sugere uma versão mais nova do PostgreSQL: troque para a 17, que é a mesma do `pg_dump` usado no backup.
2. Na tela do projeto, clique em **Connect**, desligue a opção **Connection pooling** e copie o endereço. Ele começa com `postgresql://` e o nome do servidor não tem `-pooler`.

Esse endereço tem a senha do banco. Ele não vai para o repositório nem para mensagem de WhatsApp.

### 2. API na Render

1. Crie a conta em render.com e ligue a conta ao GitHub.
2. Clique em **New > Blueprint** e escolha este repositório. Em **Blueprint Name**, dê um nome qualquer ao conjunto e deixe os outros dois campos como estão. A Render lê o `render.yaml` e pede os valores abaixo.

| Variável | Valor |
|---|---|
| `DATABASE_URL` | O endereço copiado do Neon |
| `WEB_URL` | Por enquanto, `http://localhost:5173`. O valor certo entra no passo 4 |
| `ADMIN_NOME` | Nome de quem vai administrar o sistema |
| `ADMIN_EMAIL` | E-mail dessa pessoa. É o login |
| `ADMIN_SENHA` | Senha provisória, com 8 caracteres ou mais |

O `JWT_SECRET` não aparece na lista porque a própria Render sorteia.

A região também já vem escolhida no `render.yaml`: Virgínia, a mais perto do Brasil entre as gratuitas. Ela não pode ser trocada depois que o serviço é criado.

3. Espere o primeiro deploy terminar. O endereço da API aparece no alto da página do serviço, parecido com `https://agenda-comunitaria-api.onrender.com`.
4. Abra esse endereço com `/saude` no fim. A resposta esperada é `{"ok":true}`.

A cada subida, a API aplica as migrations que faltam e roda o seed. O plano gratuito não tem terminal, por isso o seed fica no comando de início. Ele cria a linha da organização e o primeiro administrador, se ainda não existirem, e nunca troca a senha de quem já existe.

### 3. Site na Vercel

1. Crie a conta em vercel.com, clique em **Add New > Project** e importe o repositório.
2. Em **Root Directory**, escolha `web`. A Vercel reconhece o Vite sozinha.
3. Em **Environment Variables**, crie `VITE_API_URL` com o endereço da API, sem barra no fim.
4. Clique em **Deploy** e anote o endereço do site.

### 4. Ligar a API ao site

Na Render, abra o serviço, entre em **Environment** e troque o `WEB_URL` pelo endereço do site na Vercel, sem barra no fim. A API reinicia sozinha.

Sem esse passo o navegador bloqueia as chamadas do site, porque a API só aceita pedidos vindos do endereço que está em `WEB_URL`.

### 5. Primeiro acesso

1. Abra o site e clique em **Área da equipe**, no rodapé.
2. Entre com o `ADMIN_EMAIL` e a `ADMIN_SENHA`. O sistema pede a troca da senha provisória antes de liberar o painel.
3. Em **Configurações**, preencha os dados da organização e cadastre as categorias.
4. Em **Usuários**, crie o acesso de cada pessoa da equipe.

As variáveis `ADMIN_*` continuam na Render, porque o seed confere a cada subida se o administrador existe. Depois da troca, a senha provisória não entra mais.

Se o único administrador perder a senha, troque na Render o `ADMIN_EMAIL` por outro e-mail e a `ADMIN_SENHA` por uma senha provisória nova. Na subida seguinte o seed cria esse segundo administrador, que entra e dá uma senha nova ao primeiro.

### 6. Backup

Cadastre os dois segredos do backup no GitHub, como explica o [backup.md](backup.md), e rode o workflow uma vez à mão para conferir.

### Dados de exemplo, para apresentar o sistema

Para mostrar o sistema com atividades e inscrições fictícias, crie mais uma variável na Render. Abra o serviço, entre em **Environment**, no menu da esquerda, clique em **Add variable**, escreva `SEED_DEMO` com o valor `true` e salve com **Save, rebuild, and deploy**.

Na subida seguinte o seed cria as categorias, as atividades, as inscrições e um segundo usuário, `operador@exemplo.com`, com a mesma senha do administrador. As duas contas entram sem a troca de senha do primeiro acesso, e o nome da organização passa a ser "Coletivo Cultural Exemplo".

Isso acontece uma vez só, enquanto não existe nenhuma atividade cadastrada. Não use numa instalação que já está em uso pela organização.

### O que esperar do plano gratuito

- A Render desliga a API depois de 15 minutos sem acesso. A primeira visita depois disso espera cerca de um minuto, e o site mostra o aviso "O servidor está acordando". Antes de uma atividade, vale abrir o painel alguns minutos antes.
- O Neon também suspende o banco parado e religa sozinho na primeira consulta.
- Cada push na branch `main` publica de novo: a Render refaz a API e a Vercel refaz o site.

Este caminho foi testado em 02/12/2026, do começo ao fim: o projeto no Neon com PostgreSQL 17, a API criada pelo Blueprint na Render e o site importado na Vercel. No primeiro deploy a API aplicou as quatro migrations e o seed criou o administrador. A agenda abriu pelo endereço publicado, a API liberou as chamadas do navegador só para o endereço do site e as rotas da equipe recusaram quem não tinha feito login.

## Caminho 2: Docker num computador

Serve para a organização que prefere deixar o sistema num computador próprio. É preciso ter o Docker Desktop (Windows ou Mac) ou o Docker Engine com o plugin compose (Linux).

1. Na raiz do repositório, copie o arquivo `.env.example` para `.env` e troque as senhas. O `JWT_SECRET` precisa de 32 caracteres ou mais.
2. Suba os três contêineres:

   ```
   docker compose up -d --build
   ```

3. Crie o primeiro administrador, com os dados que estão no `.env`:

   ```
   docker compose exec api npx prisma db seed
   ```

4. Abra `http://localhost:8080`.

Para usar em outros aparelhos da mesma rede, troque `localhost` pelo endereço do computador nas variáveis `WEB_URL` e `VITE_API_URL` do `.env` (por exemplo, `http://192.168.0.10:8080` e `http://192.168.0.10:3000`) e rode o comando do passo 2 de novo. O endereço da API é gravado dentro do site na hora do build, por isso é preciso reconstruir.

Comandos do dia a dia:

| Para | Comando |
|---|---|
| Ver se está tudo de pé | `docker compose ps` |
| Ler o que a API registrou | `docker compose logs api` |
| Desligar sem perder os dados | `docker compose down` |
| Atualizar depois de um `git pull` | `docker compose up -d --build` |

Os dados ficam no volume `dados`. O comando `docker compose down -v` apaga esse volume, então só deve ser usado para recomeçar do zero.

Este caminho foi testado em 02/12/2026 com o Docker Desktop no Windows: os três contêineres subiram, a API aplicou as quatro migrations, o seed criou o administrador e a agenda abriu no navegador pelo endereço do contêiner do site.

## Variáveis de ambiente

| Variável | Onde | Para que serve |
|---|---|---|
| `DATABASE_URL` | API | Endereço de conexão do PostgreSQL |
| `JWT_SECRET` | API | Chave que assina o token de login. 32 caracteres ou mais |
| `WEB_URL` | API | Endereço do site que pode chamar a API, sem barra no fim |
| `PORT` | API | Porta da API. Sem valor, usa 3333. A Render define sozinha |
| `ADMIN_NOME`, `ADMIN_EMAIL`, `ADMIN_SENHA` | Seed | Primeiro administrador |
| `SEED_DEMO` | Seed | `true` cria atividades e inscrições fictícias. Só para desenvolvimento e apresentação |
| `VITE_API_URL` | Site | Endereço da API, sem barra no fim. Entra na hora do build |

Se faltar alguma variável obrigatória, a API para na subida e mostra o nome da que falta.
