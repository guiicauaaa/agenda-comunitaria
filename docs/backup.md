# Backup do banco

O banco guarda os nomes e os telefones de quem se inscreveu. Se ele se perder, a organização fica sem as listas de inscritos e sem o histórico de presença. Este guia mostra como a cópia é feita e como voltar uma cópia, nos dois jeitos de publicar o sistema.

## Sistema publicado (Neon, Render e Vercel)

### Como funciona

O arquivo `.github/workflows/backup.yml` roda no GitHub todo dia às 3h17 da manhã, no horário de Brasília. Ele:

1. copia o banco inteiro com o `pg_dump`;
2. cifra o arquivo com uma senha (`gpg`, AES-256);
3. guarda o arquivo cifrado por 30 dias, como artefato da execução.

O minuto quebrado é de propósito: na virada da hora o GitHub Actions fica mais carregado e pode atrasar ou descartar execuções agendadas.

A cópia sai cifrada porque o artefato de um repositório público pode ser baixado por qualquer conta do GitHub.

### Configuração, uma vez só

No repositório, em **Settings > Secrets and variables > Actions**, crie dois segredos:

| Segredo | Valor |
|---|---|
| `BACKUP_DATABASE_URL` | O endereço de conexão do Neon, o mesmo usado pela API. Precisa ser o endereço direto, sem `-pooler` no nome do servidor |
| `BACKUP_SENHA` | Uma senha longa, só para o backup |

A `BACKUP_SENHA` precisa ficar guardada também fora do GitHub, com quem administra o sistema. O GitHub não mostra o valor de um segredo depois de salvo, e sem a senha a cópia não abre.

Depois, na aba **Actions**, abra **Backup do banco** e clique em **Run workflow**. A execução precisa terminar verde e mostrar o artefato `backup-agenda`.

### Conferência mensal

Uma vez por mês, abra a aba **Actions** e veja a data da última execução. O GitHub desliga os workflows agendados de um repositório que passa 60 dias sem commit. Quando isso acontece, aparece um aviso na própria aba, com um botão para religar.

### Como voltar uma cópia

É preciso ter no computador o cliente do PostgreSQL 17 (`pg_restore`) e o GnuPG (`gpg`). No Windows, o Git Bash já traz o `gpg`.

1. Na aba **Actions**, abra a execução do dia desejado e baixe o artefato `backup-agenda`. Ele vem como um arquivo `.zip`.
2. Extraia o `.zip`. Dentro dele está o arquivo `agenda-AAAA-MM-DD.dump.gpg`.
3. Decifre com a `BACKUP_SENHA`:

   ```
   gpg --decrypt --output agenda.dump agenda-AAAA-MM-DD.dump.gpg
   ```

4. Restaure no banco, usando o endereço de conexão no lugar de `ENDERECO`:

   ```
   pg_restore --clean --if-exists --no-owner --no-privileges --dbname="ENDERECO" agenda.dump
   ```

5. Apague o arquivo `agenda.dump` do computador. Ele tem os dados sem cifra.

A restauração troca o conteúdo do banco pelo da cópia. O que foi gravado depois da cópia se perde. Para só consultar uma cópia antiga, restaure num banco vazio (no Neon, um projeto ou um branch novo) e deixe o banco principal como está.

## Sistema em Docker

No computador da organização a cópia é feita com dois comandos, na pasta do repositório. O primeiro grava a cópia dentro do contêiner do banco e o segundo traz o arquivo para a pasta atual:

```
docker compose exec db pg_dump -U agenda -d agenda_comunitaria --format=custom --file=/tmp/agenda.dump
docker compose cp db:/tmp/agenda.dump ./agenda.dump
```

O arquivo `agenda.dump` deve ir para fora do computador (um pen drive ou uma pasta na nuvem a que só a organização tem acesso). Ele tem nomes e telefones, então vale o mesmo cuidado de um caderno de inscrições. Para não depender da memória de alguém, os dois comandos podem entrar numa tarefa diária do Agendador de Tarefas do Windows ou do cron do Linux.

Para voltar uma cópia, a API é parada enquanto o banco é restaurado:

```
docker compose stop api
docker compose cp ./agenda.dump db:/tmp/agenda.dump
docker compose exec db pg_restore -U agenda -d agenda_comunitaria --clean --if-exists /tmp/agenda.dump
docker compose start api
```

## Teste da restauração

Os comandos deste guia foram testados em 02/12/2026, com dados fictícios.

| Cenário | O que foi feito | Resultado |
|---|---|---|
| Publicado | Cópia com `pg_dump`, cifra com `gpg`, tentativa de abrir com a senha errada, decifra com a senha certa e restauração num banco vazio. Depois, uma segunda restauração por cima da primeira | A senha errada foi recusada. As contagens ficaram iguais às do banco de origem nas duas restaurações: 12 atividades, 21 encontros, 104 inscrições, 50 presenças, 3 usuários e 6 categorias |
| Docker | Cópia, exclusão de todas as inscrições e presenças para simular a perda, e restauração | As 103 inscrições e as 48 presenças voltaram, e a API subiu de novo sem migration pendente |
| GitHub | Primeira execução do workflow, com o sistema já publicado. O artefato foi baixado, aberto com a senha errada e com a certa, e restaurado num banco vazio | A execução terminou sem erro. A senha errada foi recusada. As contagens ficaram iguais às do banco publicado: 11 atividades, 19 encontros, 103 inscrições, 48 presenças, 2 usuários e 6 categorias |

O teste do cenário publicado usou o banco de desenvolvimento, com os mesmos comandos do workflow. O teste do GitHub usou a cópia feita pelo próprio workflow, a partir do banco que está no ar.
