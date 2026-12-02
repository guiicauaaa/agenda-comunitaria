# Diagrama de classes

Os diagramas abaixo mostram as classes da API como estão no código. O GitHub desenha os blocos `mermaid` direto nesta página.

## Domínio: a hierarquia de Atividade

`Atividade` é abstrata. O que oficina e evento têm em comum fica nela. O que muda de um tipo para o outro são os quatro métodos abstratos, marcados com asterisco.

```mermaid
classDiagram
    direction TB

    class Atividade {
        <<abstract>>
        +dados DadosAtividade
        +tipo TipoAtividade*
        +vagas number ou null*
        +prazoInscricao()* Date
        +vagasLivres(confirmadas)* number ou null
        +statusDaNovaInscricao(confirmadas)* StatusInscricao
        +concluiu(presencas, encontrosRealizados)* boolean
        +terminou(agora) boolean
        +inscricoesAbertas(agora) boolean
        +encontrosRealizados(agora) number
        +conferirAtiva(agora) void
        +conferirInscricao(origem, agora) void
        +conferirPresenca(encontroId, agora) void
    }

    class Oficina {
        +FREQUENCIA_MINIMA number$
        +tipo OFICINA
        +vagas number
        +prazoInscricao() Date
        +vagasLivres(confirmadas) number
        +statusDaNovaInscricao(confirmadas) StatusInscricao
        +concluiu(presencas, encontrosRealizados) boolean
    }

    class Evento {
        +tipo EVENTO
        +vagas null
        +prazoInscricao() Date
        +vagasLivres() null
        +statusDaNovaInscricao() StatusInscricao
        +concluiu(presencas) boolean
    }

    class DadosAtividade {
        +id number
        +titulo string
        +descricao string
        +local string
        +inicio Date
        +fim Date
        +status StatusAtividade
        +categorias Categoria[]
        +encontros Encontro[]
    }

    Atividade <|-- Oficina
    Atividade <|-- Evento
    Atividade *-- DadosAtividade
```

| Método | Oficina | Evento |
|---|---|---|
| `prazoInscricao` | Início do primeiro encontro | Fim do evento |
| `vagasLivres` | Vagas menos as confirmadas | `null`, porque não há limite |
| `statusDaNovaInscricao` | Confirmada enquanto há vaga, depois lista de espera | Sempre confirmada |
| `concluiu` | Presença em pelo menos 75% dos encontros já realizados | Presença marcada |

Os serviços nunca perguntam o tipo da atividade. Eles chamam o método e cada classe responde do seu jeito. O único lugar que olha o tipo é a função `montarAtividade`, que transforma o registro do banco na classe certa.

## Erros de domínio

Todo erro de regra de negócio herda de `ErroDeDominio`. O middleware `tratarErros` responde com o `status` que cada classe define.

```mermaid
classDiagram
    direction TB

    class Error

    class ErroDeDominio {
        <<abstract>>
        +status number*
    }

    class NaoEncontradoErro {
        +status 404
    }
    class NaoAutenticadoErro {
        +status 401
    }
    class SemPermissaoErro {
        +status 403
    }
    class RegraDeNegocioErro {
        +status 409
    }
    class InscricaoDuplicadaErro
    class InscricoesEncerradasErro
    class AtividadeEncerradaErro
    class AtividadeCanceladaErro
    class VagasInsuficientesErro {
        +confirmadas number
    }

    Error <|-- ErroDeDominio
    ErroDeDominio <|-- NaoEncontradoErro
    ErroDeDominio <|-- NaoAutenticadoErro
    ErroDeDominio <|-- SemPermissaoErro
    ErroDeDominio <|-- RegraDeNegocioErro
    RegraDeNegocioErro <|-- InscricaoDuplicadaErro
    RegraDeNegocioErro <|-- InscricoesEncerradasErro
    RegraDeNegocioErro <|-- AtividadeEncerradaErro
    RegraDeNegocioErro <|-- AtividadeCanceladaErro
    RegraDeNegocioErro <|-- VagasInsuficientesErro
```

## Camadas: o caminho de uma inscrição

O controller valida a entrada e chama o serviço. O serviço tem a regra e só conhece as interfaces dos repositórios. Quem implementa as interfaces é a classe `Prisma...` no sistema e a classe `...Fake` nos testes.

```mermaid
classDiagram
    direction LR

    class InscricaoController {
        +inscreverPeloSite(req, res)
        +inscreverPelaEquipe(req, res)
        +buscarPorCodigo(req, res)
        +cancelarPorCodigo(req, res)
        +cancelar(req, res)
        +apagar(req, res)
        +listar(req, res)
    }

    class InscricaoService {
        +inscreverPeloSite(atividadeId, dados) InscricaoPublica
        +inscreverPelaEquipe(atividadeId, dados) InscricaoSaida
        +buscarPorCodigo(codigo) InscricaoPublica
        +cancelarPorCodigo(codigo) InscricaoPublica
        +cancelar(id) inscricao e promovidas
        +apagar(id) void
        +listar(atividadeId, filtro) Paginado~InscricaoSaida~
    }

    class ITransacao {
        <<interface>>
        +executar~T~(acao) T
    }

    class IAtividadeRepository {
        <<interface>>
        +listar(filtro) Paginado~Atividade~
        +listarDoPeriodo(de, ate) Atividade[]
        +buscarPorId(id) Atividade
        +travar(id) Atividade
        +criar(dados) Atividade
        +atualizar(id, dados) Atividade
        +mudarStatus(id, status) Atividade
        +excluir(id) void
    }

    class IInscricaoRepository {
        <<interface>>
        +listar(atividadeId, filtro) Paginado~Inscricao~
        +listarConfirmadas(atividadeIds) Inscricao[]
        +buscarPorId(id) Inscricao
        +buscarPorCodigo(codigo) Inscricao
        +buscarAtiva(atividadeId, telefone, nome) Inscricao
        +contar(atividadeId, status) number
        +posicaoNaEspera(inscricao) number
        +proximasDaEspera(atividadeId, quantidade) Inscricao[]
        +criar(dados) Inscricao
        +atualizar(id, dados) Inscricao
        +excluir(id) void
        +resumir(atividadeIds) ResumoInscricoes[]
    }

    class IPresencaRepository {
        <<interface>>
        +marcar(inscricaoId, encontroId) void
        +desmarcar(inscricaoId, encontroId) void
        +listarDoEncontro(encontroId) number[]
        +contarPorInscricao(inscricaoIds) Map
        +existeNosEncontros(encontroIds) boolean
    }

    class PrismaTransacao
    class PrismaAtividadeRepository
    class PrismaInscricaoRepository
    class PrismaPresencaRepository
    class TransacaoFake
    class InscricaoRepositoryFake

    InscricaoController --> InscricaoService
    InscricaoService --> ITransacao
    InscricaoService --> IAtividadeRepository
    InscricaoService --> IInscricaoRepository
    InscricaoService --> IPresencaRepository
    ITransacao <|.. PrismaTransacao
    ITransacao <|.. TransacaoFake
    IAtividadeRepository <|.. PrismaAtividadeRepository
    IInscricaoRepository <|.. PrismaInscricaoRepository
    IInscricaoRepository <|.. InscricaoRepositoryFake
    IPresencaRepository <|.. PrismaPresencaRepository
```

`Paginado<T>` é o tipo genérico de toda listagem com busca e paginação: `{ itens: T[], total, pagina, tamanho }`. `ITransacao.executar<T>` devolve o que a função passada devolver.

## Serviços e o que cada um recebe pelo construtor

As dependências são montadas num lugar só, o arquivo `api/src/container.ts`. Nenhum serviço dá `new` em repositório.

| Serviço | Recebe pelo construtor |
|---|---|
| `AuthService` | `IUsuarioRepository` e a chave que assina o token |
| `UsuarioService` | `IUsuarioRepository` |
| `CategoriaService` | `ICategoriaRepository` |
| `OrganizacaoService` | `IOrganizacaoRepository` |
| `AtividadeService` | `IAtividadeRepository`, `IInscricaoRepository`, `ICategoriaRepository` e `ITransacao` |
| `InscricaoService` | `IAtividadeRepository`, `IInscricaoRepository`, `IPresencaRepository` e `ITransacao` |
| `PresencaService` | `IAtividadeRepository`, `IInscricaoRepository` e `IPresencaRepository` |
| `RelatorioService` | `IAtividadeRepository`, `IInscricaoRepository` e `IPresencaRepository` |

Os quatro últimos dependem da hora, então recebem também uma função `agora`. No sistema ela devolve a hora do servidor. Nos testes, um relógio fixo.

Cada serviço tem o seu controller, com o mesmo nome (`AtividadeController` recebe `AtividadeService`, e assim por diante).

## Modelo de dados

São sete models no `schema.prisma`. `Atividade` e `Categoria` têm relação N:N. As outras relações são 1:N.

```mermaid
erDiagram
    Atividade ||--|{ Encontro : "tem"
    Atividade ||--o{ Inscricao : "recebe"
    Atividade }o--o{ Categoria : "classificada em"
    Inscricao ||--o{ Presenca : "tem"
    Encontro ||--o{ Presenca : "registra"

    Usuario {
        int id PK
        string nome
        string email UK
        string senhaHash
        Perfil perfil
        boolean ativo
        boolean senhaProvisoria
        datetime criadoEm
    }

    Organizacao {
        int id PK
        string nome
        string descricao
        string telefone
        string instagram
        string endereco
    }

    Categoria {
        int id PK
        string nome UK
    }

    Atividade {
        int id PK
        TipoAtividade tipo
        string titulo
        string tituloBusca
        string descricao
        string local
        datetime inicio
        datetime fim
        int vagas
        StatusAtividade status
        datetime criadaEm
    }

    Encontro {
        int id PK
        int atividadeId FK
        datetime inicio
        datetime fim
    }

    Inscricao {
        int id PK
        string codigo UK
        int atividadeId FK
        string nome
        string nomeBusca
        string telefone
        StatusInscricao status
        OrigemInscricao origem
        datetime criadaEm
        datetime promovidaEm
    }

    Presenca {
        int inscricaoId PK, FK
        int encontroId PK, FK
        datetime registradaEm
    }
```

`Usuario` e `Organizacao` não se ligam às outras tabelas. `Organizacao` tem sempre uma linha só, com os dados que aparecem no topo e no rodapé da agenda.
