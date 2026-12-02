# Agenda Comunitária

Sistema web para uma organização da comunidade divulgar oficinas e eventos, receber inscrições pela internet e controlar vagas, lista de espera e presença.

Projeto de extensão da disciplina Programação Orientada a Objetos III (Engenharia de Software, UNIFAN, 5º período), dentro da proposta "Web para a Comunidade: aplicações web em TypeScript para organizações locais".

- Organização parceira: Coletivo Cultural Pé de Buriti, de Aparecida de Goiânia (GO)
- Endereço publicado: https://agenda-comunitaria.vercel.app
- Manual do usuário: [docs/manual-do-usuario.md](docs/manual-do-usuario.md)

![Agenda pública no computador](docs/imagens/agenda-computador.png)

## O que o sistema faz

Para o público, sem login:

- agenda com busca e filtro por categoria;
- inscrição com nome e telefone;
- lista de espera quando as vagas da oficina acabam;
- página da própria inscrição, para consultar e cancelar.

Para a equipe, com login:

- cadastro de oficinas (com vagas e vários encontros) e de eventos (entrada livre);
- lista de inscritos com busca, inscrição feita no balcão e cancelamento;
- promoção automática de quem está na lista de espera quando uma vaga abre;
- chamada por encontro, feita pelo celular;
- relatório de participação por período;
- dois perfis: o operador cuida das listas e da chamada, e o administrador também cria atividades, vê o relatório e gerencia usuários.

<p>
  <img src="docs/imagens/agenda.png" alt="Agenda no celular" width="200">
  <img src="docs/imagens/inscricao.png" alt="Inscrição no celular" width="200">
  <img src="docs/imagens/chamada.png" alt="Chamada no celular" width="200">
</p>

## Tecnologias

| Parte | O que usa |
|---|---|
| API (`api/`) | Node 24, TypeScript, Express 5, Prisma 7, PostgreSQL 17, Zod, JWT, bcryptjs, Vitest |
| Site (`web/`) | React 19, TypeScript, Vite, React Router, Bootstrap 5 |
| Publicação | Vercel (site), Render (API) e Neon (banco), ou Docker |

As duas pastas são projetos independentes, cada uma com o seu `package.json`.

## Como rodar no computador

É preciso ter o Node 24 e o PostgreSQL 17.

API:

```
cd api
cp .env.example .env
npm install
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Antes do `migrate`, ajuste no `.env` o usuário e a senha do PostgreSQL em `DATABASE_URL` e escolha a senha do administrador em `ADMIN_SENHA`. O `migrate deploy` cria o banco se ele ainda não existir. A API sobe em `http://localhost:3333`.

Site, em outro terminal:

```
cd web
cp .env.example .env
npm install
npm run dev
```

O site abre em `http://localhost:5173`.

Com `SEED_DEMO=true` no `.env` da API, o seed cria atividades e inscrições fictícias e dois usuários:

| E-mail | Perfil | Senha |
|---|---|---|
| `admin@exemplo.com` | Administrador | A que está em `ADMIN_SENHA` |
| `operador@exemplo.com` | Operador | A mesma |

Para subir tudo com Docker, sem instalar Node nem PostgreSQL, veja o [guia de publicação](docs/publicacao.md).

## Testes e qualidade

```
cd api
npm test
npm run lint
npm run typecheck
```

São 88 testes das regras de negócio, com o Vitest. Eles usam repositórios em memória no lugar do banco, então rodam sem PostgreSQL. A exceção é o teste de concorrência, que dispara dez inscrições ao mesmo tempo para três vagas num banco de verdade e só roda quando `DATABASE_URL_TESTE` está definida.

No site, `npm run lint` e `npm run build` conferem o ESLint e os tipos. As duas pastas têm Prettier (`npm run format`).

O arquivo `.github/workflows/ci.yml` roda essas conferências a cada push e a cada pull request.

## Organização do código

```
api/
  prisma/
    schema.prisma        os 7 models
    migrations/          as migrations versionadas
    seed.ts              organização e primeiro administrador
    demonstracao.ts      dados fictícios
  src/
    domain/              Atividade, Oficina, Evento, erros e tipos
    repositories/        interfaces e as classes que usam o Prisma
    services/            regras de negócio
    controllers/         leem o pedido, validam e chamam o serviço
    schemas/             validação das entradas com Zod
    middlewares/         login, perfil, limite de pedidos e tratamento de erros
    routes/              rotas públicas e rotas da equipe
    container.ts         monta repositórios, serviços e controllers
  tests/                 testes e repositórios em memória
web/
  src/
    api/                 cliente HTTP e tipos das respostas
    auth/                sessão e rota protegida
    hooks/               useDados, usePaginado, useFormulario, useFiltros, useAuth
    components/          peças usadas em mais de uma página
    pages/publico/       agenda, atividade, inscrição, privacidade, login
    pages/painel/        atividades, inscrições, chamada, relatório, usuários
docs/                    requisitos, protótipo, diagrama de classes, manual, publicação e backup
```

O caminho de um pedido é sempre o mesmo: rota, controller, serviço, repositório. Para seguir um exemplo inteiro, abra `routes/publicas.ts`, `InscricaoController`, `InscricaoService` e `PrismaInscricaoRepository`.

## Onde está cada requisito do enunciado

### POO com TypeScript

| Requisito | Onde está |
|---|---|
| Modo strict | `"strict": true` em `api/tsconfig.json` e em `web/tsconfig.app.json` |
| Regras de negócio em classes de serviço | `api/src/services/`, com oito serviços |
| Interfaces para os repositórios | `api/src/repositories/interfaces.ts`: seis interfaces de repositório e `ITransacao`. No sistema, quem implementa são as classes `Prisma...`. Nos testes, as classes em memória de `api/tests/fakes/` |
| Classe abstrata e polimorfismo | `api/src/domain/Atividade.ts`: `Atividade` é abstrata, e `Oficina` e `Evento` respondem de jeitos diferentes a `prazoInscricao`, `vagasLivres`, `statusDaNovaInscricao` e `concluiu` |
| Genéricos | `Paginado<T>` em `domain/tipos.ts` e `ITransacao.executar<T>`. No site, `useDados<T>`, `usePaginado<T>` e `useFormulario<T>` |
| Erros de domínio em classes próprias | `api/src/domain/erros.ts`, a partir da classe abstrata `ErroDeDominio`. O middleware `tratarErros` transforma cada erro na resposta HTTP |

### Arquitetura do back-end

| Requisito | Onde está |
|---|---|
| API REST em TypeScript | Express 5, com 30 rotas em `api/src/routes/` |
| Camadas | `routes/`, `controllers/`, `services/` e `repositories/` |
| Injeção de dependência por construtor | Todo serviço recebe os repositórios pelo construtor. A montagem fica só em `api/src/container.ts` |
| Validação das entradas | Zod em `api/src/schemas/`, chamado pelos controllers antes do serviço. `config.ts` valida as variáveis de ambiente |

### Prisma

| Requisito | Onde está |
|---|---|
| Ao menos 5 models | São 7: `Usuario`, `Organizacao`, `Categoria`, `Atividade`, `Encontro`, `Inscricao` e `Presenca` |
| Relacionamento 1:N | `Atividade` com `Encontro` e com `Inscricao`. `Inscricao` e `Encontro` com `Presenca` |
| Relacionamento N:N | `Atividade` com `Categoria` (tabela `_AtividadeToCategoria`) |
| Migrations versionadas | `api/prisma/migrations/`, aplicadas com `prisma migrate deploy` |
| Seed com dados fictícios | `api/prisma/seed.ts` e `api/prisma/demonstracao.ts` |
| Transação | `PrismaTransacao.executar`. Inscrever, cancelar, apagar dados e alterar atividade rodam dentro dela, com a linha da atividade travada (`travar`, em `PrismaAtividadeRepository`). É o que impede duas pessoas de ficarem com a última vaga |
| Consulta com agregação | `groupBy` em `PrismaInscricaoRepository.resumir` e em `PrismaPresencaRepository.contarPorInscricao`. Elas alimentam o relatório de participação (`RelatorioService`, tela Relatório) |

### React

| Requisito | Onde está |
|---|---|
| Componentes funcionais tipados | `web/src/components/` e `web/src/pages/`, com `type Props` |
| `useState`, `useEffect` e hook próprio | `web/src/hooks/`. O `useDados` usa os dois e serve de base para o `usePaginado` |
| Rotas | `web/src/App.tsx`, com React Router e a `RotaProtegida` |
| Formulários com validação e mensagens | Inscrição, login, atividade, organização, categoria, usuário e senha, com `useFormulario` e `util/validacoes.ts` |
| Listagens com busca e paginação | Agenda pública, atividades do painel e inscritos de uma atividade |
| Layout para celular | Bootstrap 5, conferido em telas de 360 px de largura |

### Segurança, qualidade e publicação

| Requisito | Onde está |
|---|---|
| Senha em hash | `bcryptjs`, em `api/src/util/senha.ts`. A coluna é `Usuario.senhaHash` |
| Dois perfis com permissões diferentes | `ADMIN` e `OPERADOR`. O middleware `exigirPerfil` protege as rotas em `routes/internas.ts`, e o menu do site muda conforme o perfil |
| Parte pública sem login | `routes/publicas.ts` e `web/src/pages/publico/` |
| Testes automatizados | `api/tests/`, 88 testes com Vitest |
| ESLint e Prettier | `eslint.config.js` e `.prettierrc` nas duas pastas |
| Publicação | `render.yaml`, `web/vercel.json`, `Dockerfile` nas duas pastas e `docker-compose.yml`. O passo a passo está em [docs/publicacao.md](docs/publicacao.md) |
| Rotina de backup | `.github/workflows/backup.yml` e [docs/backup.md](docs/backup.md) |

### Dados pessoais

| Requisito | Onde está |
|---|---|
| Coletar só o necessário | A inscrição guarda nome e telefone. Não pede CPF, e-mail nem endereço |
| Aviso de privacidade | Caixa de aceite obrigatória no formulário público, com link para a página `/privacidade`. A API recusa a inscrição do site sem o aceite |
| Nada sensível no repositório | Senhas e endereços ficam em variáveis de ambiente. Os arquivos `.env.example` não têm valor real, e o seed usa nomes inventados e telefones de uma faixa de exemplo |
| Direito de exclusão | O administrador apaga a inscrição e as presenças de quem pedir (`DELETE /inscricoes/:id`) |

## Documentos

| Documento | Conteúdo |
|---|---|
| [docs/requisitos.md](docs/requisitos.md) | Histórias de usuário e regras de negócio |
| [docs/prototipo.md](docs/prototipo.md) | Mapa de navegação e esboço das telas |
| [docs/diagrama-de-classes.md](docs/diagrama-de-classes.md) | Diagramas de classes e modelo de dados |
| [docs/manual-do-usuario.md](docs/manual-do-usuario.md) | Manual para a equipe da organização |
| [docs/publicacao.md](docs/publicacao.md) | Como colocar no ar |
| [docs/backup.md](docs/backup.md) | Cópia e restauração do banco |

## Autor

Guilherme Cauã Oliveira da Costa, Engenharia de Software, UNIFAN. Professor: Daniel Corrêa da Silva.
