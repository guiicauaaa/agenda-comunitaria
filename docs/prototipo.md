# Protótipo das telas

Este documento registra o mapa de navegação e o esboço das telas principais, em baixa fidelidade. Os esboços mostram o que cada tela precisa ter e em que ordem, sem cor nem acabamento.

As telas prontas, com dados de exemplo, estão no [manual do usuário](manual-do-usuario.md).

## Ponto de partida

- Quem usa o painel é uma ou duas pessoas de uma organização pequena, quase sempre no celular e em pé, na porta da atividade.
- Quem usa a agenda chega por um link no WhatsApp ou no Instagram, também no celular.
- Por isso as telas foram pensadas primeiro para 360 px de largura e depois ampliadas para o computador.

## Mapa de navegação

As telas em cinza são só do administrador.

```mermaid
flowchart TD
    agenda["Agenda"] --> atividade["Página da atividade"]
    atividade -->|inscrição enviada| inscricao["Minha inscrição"]
    agenda --> privacidade["Aviso de privacidade"]
    agenda --> entrar["Entrar"]
    entrar -->|senha provisória| conta["Minha conta"]
    entrar --> painel["Painel: atividades"]
    conta --> painel
    painel --> inscritos["Inscritos da atividade"]
    inscritos --> chamada["Chamada"]
    painel --> nova["Nova atividade"]
    inscritos --> editar["Editar atividade"]
    painel --> relatorio["Relatório"]
    painel --> usuarios["Usuários"]
    painel --> configuracoes["Configurações"]

    classDef soAdmin fill:#e6e6e6,stroke:#777,color:#222
    class nova,editar,relatorio,usuarios,configuracoes soAdmin
```

A parte de cima do mapa (agenda, atividade, inscrição e aviso de privacidade) é pública. Do login para baixo, só a equipe entra.

## Parte pública

<p>
  <img src="prototipo/agenda.svg" alt="Esboço da agenda" width="230">
  <img src="prototipo/atividade.svg" alt="Esboço da página da atividade" width="230">
  <img src="prototipo/minha-inscricao.svg" alt="Esboço da página da inscrição" width="230">
</p>

| Tela | O que precisa ter |
|---|---|
| Agenda | Nome da organização no topo, busca, filtro por categoria e um cartão por atividade com tipo, título, data, local e situação das vagas. Contato da organização e link do aviso de privacidade no rodapé |
| Página da atividade | Encontros, local e vagas antes do formulário. O formulário pede só nome e telefone e tem a caixa do aviso de privacidade. A descrição fica depois, para o botão de inscrição aparecer sem rolar muito |
| Minha inscrição | Situação em destaque (confirmada, lista de espera com a posição, ou cancelada), os dados da atividade e os botões para guardar o endereço e para cancelar |

A pessoa não cria conta. O endereço da página da inscrição é o comprovante dela.

## Painel

<p>
  <img src="prototipo/painel-atividades.svg" alt="Esboço da lista de atividades do painel" width="230">
  <img src="prototipo/inscritos.svg" alt="Esboço da lista de inscritos" width="230">
  <img src="prototipo/chamada.svg" alt="Esboço da chamada" width="230">
</p>

| Tela | O que precisa ter |
|---|---|
| Atividades | Busca, filtro por período e por situação e uma linha por atividade, com os números em texto ("8 de 12 vagas, 0 em espera"). O botão de nova atividade aparece só para o administrador |
| Inscritos da atividade | Os números da atividade no alto, as ações em botões e a lista de pessoas com situação, telefone e presenças. Cada pessoa tem os seus botões na linha de baixo |
| Chamada | Escolha do encontro, contador de presentes e um botão largo por pessoa, que alterna entre "Marcar presença" e "Presente". O toque salva na hora |

## Decisões de interface

- Uma coisa principal por tela, em uma coluna.
- Rótulo sempre acima do campo, e mensagem de erro embaixo do campo que tem o problema.
- Botão com verbo ("Salvar", "Publicar", "Fazer chamada") e com altura mínima de 44 px, para o toque no celular.
- Ação que cancela ou apaga pede confirmação.
- Cores com significado fixo: verde para confirmado e presente, amarelo para lista de espera, vermelho para cancelado e para ação que apaga, cinza para rascunho.
- Nenhuma tela tem rolagem para o lado no celular.

## Conferência das telas prontas

As telas prontas foram conferidas em 360 px de largura e no computador. O que mudou depois dessa conferência está no fim dos [requisitos](requisitos.md#ajustes-depois-dos-testes).
