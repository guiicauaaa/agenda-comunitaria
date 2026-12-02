# Manual do usuário

Este manual é para a equipe da organização que usa a Agenda Comunitária. Ele mostra o que o público vê e como a equipe cuida das atividades, das inscrições e da chamada.

As telas das figuras usam dados de exemplo. Nenhum nome ou telefone é de pessoa real.

- Endereço do site: https://agenda-comunitaria.vercel.app
- Quem procurar em caso de dúvida: Guilherme Cauã Oliveira da Costa, estudante responsável pelo projeto

## 1. O que o sistema faz

A Agenda Comunitária tem duas partes:

- a **agenda pública**, que qualquer pessoa abre pelo link, sem senha, para ver as atividades e se inscrever;
- o **painel**, que só a equipe abre, com e-mail e senha, para cadastrar atividades, ver os inscritos, fazer a chamada e tirar o relatório.

Existem dois tipos de atividade:

| Tipo | Como funciona |
|---|---|
| Oficina | Tem número de vagas e pode ter vários encontros. Quando as vagas acabam, as próximas pessoas entram na lista de espera |
| Evento | Entrada livre, num dia só. A inscrição serve para a organização saber quantas pessoas esperar |

O sistema funciona no celular e no computador. As figuras deste manual foram tiradas na tela do celular.

## 2. O que o público vê

### A agenda

<img src="imagens/agenda.png" alt="Agenda pública com a busca e os cartões das atividades" width="270">

A agenda mostra as atividades publicadas que ainda não terminaram, da mais próxima para a mais distante. A pessoa pode buscar pelo nome da atividade e filtrar por categoria.

Cada cartão mostra a situação das vagas:

| Texto no cartão | O que quer dizer |
|---|---|
| 5 vagas | A oficina ainda tem vagas |
| Lista de espera | As vagas acabaram. Quem se inscrever entra na espera |
| Entrada livre | É um evento, sem limite de pessoas |
| Inscrições pelo site encerradas | A oficina já começou. Só a equipe consegue encaixar alguém |

### A inscrição

<img src="imagens/inscricao.png" alt="Página de uma oficina com o formulário de inscrição preenchido" width="270">

Ao tocar numa atividade, a pessoa vê os encontros, o local e o formulário. Ela informa o nome de quem vai participar e um telefone com DDD, marca que leu o aviso de privacidade e toca em **Quero participar**.

O sistema não aceita a mesma pessoa (mesmo nome e mesmo telefone) duas vezes na mesma atividade.

### A página da inscrição

<img src="imagens/comprovante.png" alt="Página da inscrição confirmada, com os botões de copiar o endereço, guardar no WhatsApp e cancelar" width="270">

Depois de se inscrever, a pessoa cai na página da própria inscrição. Essa página é o comprovante. É pelo endereço dela que a pessoa consulta a situação e cancela, sem precisar de senha. Por isso a página sugere **Copiar endereço** ou **Guardar no meu WhatsApp**.

Quem entrou na lista de espera vê a sua posição nessa mesma página.

Se a pessoa perder o endereço, a equipe encontra a inscrição no painel, pelo nome ou pelo telefone, e cancela por lá se for preciso.

## 3. Entrar no painel

<img src="imagens/entrar.png" alt="Tela de entrada da área da equipe" width="270">

1. No rodapé da agenda, toque em **Área da equipe**.
2. Informe o seu e-mail e a sua senha e toque em **Entrar**.

No primeiro acesso a senha é provisória. O sistema abre a tela **Minha conta** e só libera o painel depois que você escolher uma senha nova, com 8 caracteres ou mais.

O acesso vale por 8 horas. Depois disso o sistema pede a senha de novo.

### O que cada perfil pode fazer

| Tarefa | Operador | Administrador |
|---|---|---|
| Ver as atividades e os inscritos | Sim | Sim |
| Inscrever alguém e cancelar inscrição | Sim | Sim |
| Fazer a chamada | Sim | Sim |
| Copiar o link de divulgação | Sim | Sim |
| Criar, editar, publicar, cancelar e excluir atividade | Não | Sim |
| Apagar os dados de uma pessoa | Não | Sim |
| Ver o relatório | Não | Sim |
| Cuidar dos usuários e das configurações | Não | Sim |

### O menu

<img src="imagens/menu-e-conta.png" alt="Menu do painel aberto no celular, na tela Minha conta" width="270">

No celular, o menu abre pelo botão com três riscos, no alto da tela. O operador vê **Atividades**, **Minha conta** e **Ver a agenda**. O administrador vê também **Relatório**, **Usuários** e **Configurações**.

Para sair, abra o menu e toque em **Sair**. Em celular ou computador compartilhado, saia sempre.

## 4. Atividades

<img src="imagens/painel-atividades.png" alt="Lista de atividades do painel, com busca e filtros" width="270">

A tela **Atividades** abre com as próximas. Os filtros mostram também as passadas e separam por situação:

| Situação | O que quer dizer |
|---|---|
| Rascunho | Está cadastrada, mas ainda não aparece na agenda |
| Publicada | Aparece na agenda e recebe inscrições |
| Cancelada | Aparece como cancelada para quem tem o link e não recebe inscrições |

### Cadastrar uma atividade (administrador)

<img src="imagens/nova-atividade.png" alt="Formulário de nova atividade, com dois encontros" width="270">

1. Toque em **Nova atividade**.
2. Escolha o tipo: oficina ou evento. O tipo não muda depois.
3. Preencha o título, a descrição e o local.
4. Na oficina, informe o número de vagas.
5. Informe a data e o horário. Na oficina, toque em **Adicionar encontro** para cada dia de aula. O encontro novo já vem uma semana depois do anterior, no mesmo horário.
6. Marque as categorias, se quiser.
7. Toque em **Salvar**.

A atividade nasce como rascunho. Confira os dados e toque em **Publicar** para ela aparecer na agenda.

### Divulgar

Na página da atividade, toque em **Copiar link de divulgação** e cole o link no WhatsApp ou no Instagram. Quem abre o link cai direto na página da atividade.

### Alterar, cancelar e excluir (administrador)

- **Editar** muda os dados. Se a data mudar, avise os inscritos: o sistema não envia mensagem sozinho.
- O número de vagas não pode ficar menor que o número de inscrições confirmadas. Se as vagas aumentarem, a lista de espera anda sozinha.
- Um encontro que já teve chamada não pode ser removido.
- **Cancelar atividade** não tem volta. As inscrições continuam na lista para a equipe avisar as pessoas.
- **Excluir** só funciona para atividade sem inscrição. Com inscrição, o caminho é cancelar.

## 5. Inscrições

<img src="imagens/inscricoes.png" alt="Página de uma oficina no painel, com a lista de inscritos" width="270">

Toque numa atividade para ver os inscritos. No alto ficam os números: confirmadas, em espera e encontros realizados. Abaixo, a lista, com busca por nome ou telefone e filtro por situação.

O telefone de cada pessoa é um link: tocar nele abre a conversa no WhatsApp.

### Inscrever alguém

Serve para quem procura a organização pessoalmente ou pelo WhatsApp.

1. Toque em **Adicionar pessoa**.
2. Informe o nome e o telefone e toque em **Inscrever**.

A equipe consegue inscrever até o fim da atividade, mesmo depois que o site parou de aceitar. Se não houver vaga, a pessoa entra na lista de espera.

### Cancelar uma inscrição

1. Ache a pessoa na lista e toque em **Cancelar inscrição**.
2. Confirme.

Se a oficina estava cheia, a primeira pessoa da lista de espera fica confirmada na hora. O painel mostra quem saiu da espera e o link **Avisar no WhatsApp**, com a mensagem pronta. O aviso é importante: a pessoa só fica sabendo da vaga se a equipe avisar.

### Apagar os dados de uma pessoa (administrador)

Quando alguém pede para ter os dados apagados, toque em **Apagar dados** na linha da pessoa. A inscrição e as presenças saem do sistema de vez. Essa ação não tem volta.

## 6. Chamada

<img src="imagens/chamada.png" alt="Chamada do segundo encontro de uma oficina, com seis de oito presentes" width="270">

1. Na página da atividade, toque em **Fazer chamada**.
2. Na oficina com vários encontros, confira o encontro escolhido no alto da tela. A tela já abre no encontro do dia.
3. Toque em **Marcar presença** ao lado de cada pessoa que chegou. O botão fica verde e a presença é salva na hora, sem botão de salvar.

Para desfazer, toque de novo no botão.

A chamada de um encontro abre uma hora antes do início dele. Só aparecem as pessoas com inscrição confirmada. Quem chegou sem inscrição entra antes pela opção **Adicionar pessoa**.

## 7. Relatório (administrador)

<img src="imagens/relatorio.png" alt="Relatório de participação do mês" width="270">

A tela **Relatório** mostra a participação nas atividades de um período. Escolha as datas e toque em **Gerar**.

No alto ficam os totais: atividades, inscrições feitas pelo site, inscrições feitas pela equipe e pessoas que concluíram. Na tabela, cada atividade tem as suas confirmadas e os seus concluintes. No computador a tabela mostra também as vagas, a lista de espera, as canceladas, os encontros e a média de presentes.

Quem conta como concluinte:

- na oficina, quem esteve em pelo menos 75% dos encontros já realizados;
- no evento, quem teve a presença marcada.

## 8. Configurações (administrador)

<img src="imagens/configuracoes.png" alt="Tela de configurações, com os dados da organização e as categorias" width="270">

Em **Dados da organização** ficam o nome, a descrição, o telefone, o Instagram e o endereço. Eles aparecem no topo e no rodapé da agenda e no aviso de privacidade.

Em **Categorias** ficam os assuntos usados para organizar a agenda, como Música ou Esporte. Excluir uma categoria não apaga as atividades. Elas só deixam de estar nessa categoria.

## 9. Usuários (administrador)

<img src="imagens/usuarios.png" alt="Lista de usuários do painel" width="270">

Cada pessoa da equipe precisa do seu próprio acesso. Não compartilhe senha.

Para criar um acesso:

1. Toque em **Novo usuário**.
2. Informe o nome e o e-mail da pessoa e escolha o perfil.
3. Crie uma senha provisória e toque em **Salvar**.
4. Passe a senha provisória para a pessoa. Ela vai trocar no primeiro acesso.

Quando alguém sai da equipe, toque em **Editar** e desmarque **Ativo**. A pessoa perde o acesso na hora.

Quando alguém esquece a senha, toque em **Editar** e preencha **Nova senha provisória**.

Vale a pena ter dois administradores. Assim, se um esquecer a senha, o outro resolve.

## 10. Cuidados com os dados das pessoas

O sistema guarda só o nome e o telefone de quem se inscreve. Mesmo assim, são dados pessoais, e a organização responde por eles.

- Use os telefones só para falar da atividade em que a pessoa se inscreveu.
- Não copie a lista de inscritos para grupos nem para outras pessoas.
- Se alguém pedir para sair da lista, cancele a inscrição. Se pedir para apagar os dados, use **Apagar dados**.
- Desative o acesso de quem saiu da equipe.
- Na inscrição de criança, quem preenche é o responsável, com o telefone do responsável.

O texto completo que o público lê está no link **Aviso de privacidade**, no rodapé da agenda.

## 11. Dúvidas comuns

**O site ficou parado em "O servidor está acordando".** A hospedagem gratuita desliga o sistema quando ninguém usa por alguns minutos. A primeira visita depois disso demora até um minuto. Em dia de atividade, abra o painel alguns minutos antes.

**A chamada não deixa marcar presença.** A chamada de cada encontro abre uma hora antes do início. Confira também se o encontro escolhido no alto da tela é o do dia.

**A pessoa diz que se inscreveu, mas não aparece na chamada.** Procure pelo telefone na lista de inscritos. Ela pode estar na lista de espera ou com a inscrição cancelada. A chamada mostra só as confirmadas.

**Preciso mudar a data de um encontro.** O administrador abre a atividade, toca em **Editar** e muda a data. Depois é preciso avisar os inscritos.

**Inscrevi alguém por engano.** Cancele a inscrição. Se a pessoa nem deveria estar na lista, o administrador pode usar **Apagar dados**.

**Esqueci a minha senha.** Peça uma senha provisória a um administrador.

**Existe cópia de segurança?** Sim. Todo dia, de madrugada, uma cópia do banco é guardada no GitHub, cifrada com senha, e fica lá por 30 dias. Se for preciso voltar uma cópia, fale com quem dá suporte ao sistema.
