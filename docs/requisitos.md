# Requisitos e histórias de usuário

## De onde vieram

O tema é um dos exemplos do enunciado do projeto de extensão: agenda de eventos e oficinas com inscrição online e controle de presença, para um coletivo cultural ou projeto social.

A primeira versão desta lista saiu do tema. Os ajustes feitos depois dos testes ficam registrados na última seção.

Organização parceira: Coletivo Cultural Pé de Buriti, de Aparecida de Goiânia (GO). Oferece oficinas e eventos gratuitos para a comunidade.

## Quem usa o sistema

| Perfil | Quem é | Como entra |
|---|---|---|
| Visitante | Qualquer pessoa da comunidade | Sem login, pelo link que a organização divulga |
| Operador | Pessoa da equipe que cuida das listas e da porta | E-mail e senha |
| Administrador | Quem responde pela agenda da organização | E-mail e senha |

O administrador faz tudo o que o operador faz.

## Histórias de usuário

### Visitante

**HU01. Ver a agenda.** Como visitante, quero ver as próximas atividades com data, local e vagas, para escolher de qual participar.

- A agenda mostra só atividades publicadas que ainda não terminaram, da mais próxima para a mais distante.
- A busca encontra o título mesmo sem acento ("croche" encontra "crochê").
- Dá para filtrar por categoria.
- A lista vem em páginas de 9 atividades.

**HU02. Fazer a inscrição.** Como visitante, quero me inscrever informando só o nome e o telefone, para garantir a minha vaga sem criar conta.

- O formulário pede nome, telefone com DDD e a confirmação de leitura do aviso de privacidade.
- Cada campo com problema mostra a sua mensagem.
- A mesma pessoa (mesmo nome e mesmo telefone) não entra duas vezes na mesma atividade.
- Depois de enviar, a pessoa cai na página da própria inscrição.

**HU03. Entrar na lista de espera.** Como visitante, quero entrar numa lista de espera quando as vagas da oficina acabam, para ser chamado se alguém desistir.

- Com as vagas esgotadas, o botão passa a ser "Entrar na lista de espera".
- A página da inscrição mostra a posição na espera.

**HU04. Consultar e cancelar a inscrição.** Como visitante, quero consultar e cancelar a minha inscrição pelo endereço que recebi, para liberar a vaga se eu não puder ir.

- O endereço tem um código de 10 caracteres e funciona sem login.
- A página mostra a situação (confirmada, em espera ou cancelada), os encontros e o local.
- O cancelamento pede confirmação e vale até o fim da atividade.

**HU05. Saber o que é feito com os meus dados.** Como visitante, quero ler um aviso de privacidade antes de me inscrever, para saber para que servem o meu nome e o meu telefone.

- O aviso tem página própria e link ao lado da caixa de aceite.
- A inscrição pelo site não é aceita sem a caixa marcada.

### Equipe (operador e administrador)

**HU06. Entrar no painel.** Como pessoa da equipe, quero entrar com e-mail e senha, para que só a equipe veja os dados dos inscritos.

- E-mail desconhecido, senha errada e usuário inativo recebem a mesma resposta.
- Quem entra com senha provisória precisa trocar a senha antes de usar o painel.

**HU07. Ver os inscritos de uma atividade.** Como pessoa da equipe, quero ver a lista de inscritos com busca, para achar alguém pelo nome ou pelo telefone.

- A lista mostra nome, telefone, situação e quantas presenças a pessoa tem.
- Dá para filtrar por situação (confirmadas, lista de espera, canceladas).
- O telefone abre a conversa no WhatsApp.

**HU08. Inscrever alguém no balcão.** Como pessoa da equipe, quero inscrever quem me procura pessoalmente ou pelo WhatsApp, para atender quem não usa o site.

- A equipe inscreve até o fim da atividade, mesmo depois do prazo do site.
- A inscrição fica marcada como feita pela equipe.

**HU09. Cancelar uma inscrição.** Como pessoa da equipe, quero cancelar a inscrição de quem avisou que não vai, para a vaga passar para a próxima pessoa da espera.

- Ao cancelar uma inscrição confirmada de uma oficina cheia, a primeira pessoa da lista de espera é confirmada na hora.
- A tela mostra quem saiu da espera e um link com a mensagem pronta para avisar pelo WhatsApp.

**HU10. Fazer a chamada.** Como pessoa da equipe, quero marcar a presença pelo celular em cada encontro, para a organização saber quem veio.

- A chamada mostra as pessoas confirmadas em ordem de nome.
- Um toque marca ou desmarca, e a marcação é salva na hora.
- A chamada de um encontro abre uma hora antes do início dele.

### Administrador

**HU11. Cadastrar atividade.** Como administrador, quero cadastrar oficinas e eventos, para divulgar a agenda.

- A oficina tem número de vagas e de 1 a 40 encontros. O evento tem entrada livre e acontece num dia só.
- A atividade nasce como rascunho e só aparece na agenda depois de publicada.
- Dá para editar, cancelar e excluir. A exclusão só vale para atividade sem inscrição.

**HU12. Divulgar uma atividade.** Como administrador, quero copiar o link de uma atividade, para divulgar no WhatsApp e no Instagram.

**HU13. Ver o relatório de participação.** Como administrador, quero um relatório por período, para prestar contas e planejar as próximas atividades.

- O relatório mostra, por atividade: vagas, confirmadas, em espera, canceladas, encontros, média de presentes e quantas pessoas concluíram.
- Os totais separam as inscrições feitas pelo site das feitas pela equipe.

**HU14. Cuidar dos acessos.** Como administrador, quero criar e desativar usuários, para controlar quem entra no painel.

- Cada usuário novo recebe uma senha provisória.
- Ninguém consegue tirar o próprio acesso de administrador.

**HU15. Manter os dados da organização.** Como administrador, quero editar o nome, o contato e as categorias, para a agenda ter a cara da organização.

**HU16. Apagar os dados de uma pessoa.** Como administrador, quero apagar a inscrição de quem pediu, para atender o direito de exclusão previsto na LGPD.

- A linha sai do banco, com as presenças.
- Se a pessoa estava confirmada numa oficina cheia, a vaga passa para a lista de espera.

## Regras de negócio

| Regra | Onde está no código |
|---|---|
| Na oficina, quem chega depois das vagas vai para a lista de espera. No evento, toda inscrição é confirmada | `Oficina.statusDaNovaInscricao` e `Evento.statusDaNovaInscricao` |
| O site aceita inscrição na oficina até o início do primeiro encontro e no evento até o fim. A equipe inscreve até o fim | `prazoInscricao` e `Atividade.conferirInscricao` |
| Mesmo nome e mesmo telefone não se inscrevem duas vezes na mesma atividade. Inscrição cancelada não conta | `InscricaoService.inscrever` |
| Duas pessoas que se inscrevem ao mesmo tempo não ocupam a mesma vaga | Transação com trava na linha da atividade, em `PrismaTransacao` e `PrismaAtividadeRepository.travar` |
| Quando uma vaga abre, entra a pessoa mais antiga da lista de espera | `preencherVagas` |
| As vagas não podem ficar abaixo do número de inscrições confirmadas | `AtividadeService.atualizar` e `VagasInsuficientesErro` |
| Só inscrição confirmada tem presença, e a presença abre uma hora antes do encontro | `PresencaService.marcar` e `Atividade.conferirPresenca` |
| Na oficina, conclui quem esteve em pelo menos 75% dos encontros já realizados. No evento, quem teve a presença marcada | `Oficina.concluiu` e `Evento.concluiu` |
| Atividade cancelada não é alterada. Atividade com inscrição não é excluída. O tipo não muda depois de criada | `AtividadeService` |
| Encontro que já teve chamada não pode ser removido | `conferirEncontros`, em `AtividadeService.ts` |
| Usuário inativo não entra. Quem entra com senha provisória troca a senha primeiro | `AuthService.entrar` e `RotaProtegida` |
| Dez tentativas de login e vinte inscrições a cada dez minutos, por endereço de rede | `limitarPedidos` |

## Requisitos não funcionais

- A interface funciona no celular, a partir de 360 px de largura, e no computador.
- O sistema guarda só o nome e o telefone de quem se inscreve. Não pede CPF, e-mail, endereço nem data de nascimento.
- A senha da equipe é guardada como hash.
- Nenhuma rota pública devolve lista de pessoas, e a página da inscrição não mostra o telefone.
- A publicação usa planos gratuitos, e o banco tem cópia diária.
- Nada no código é preso a uma organização: nome, contato e categorias são dados editados no painel.

## Fora do escopo

- Pagamento de inscrição.
- Envio automático de mensagem. O sistema monta a mensagem e abre o WhatsApp, e quem envia é a equipe.
- Certificado de participação.
- Mais de uma organização na mesma instalação.
- Recuperação de senha por e-mail. Quem esquece a senha pede outra provisória ao administrador.
- Fotos e arquivos nas atividades.

## Ajustes depois dos testes

Mudanças feitas em 02/12/2026, depois de conferir as telas em tamanho de celular e de computador:

- O usuário desativado perde o acesso na hora. Antes, quem já estava dentro continuava até o token vencer.
- O botão de copiar o link de divulgação (HU12) aparece também para o operador.
- Quando o navegador não deixa copiar, o painel mostra o link, e a página da inscrição avisa para copiar o endereço da barra.
- As opções de tipo de atividade e de perfil ficaram só com o nome. A explicação foi para baixo do campo, para caber no celular.
- O relatório de participação inclui a oficina que começou antes do período escolhido e ainda acontece dentro dele.
