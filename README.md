# CAOSTECH · Protótipo de aconselhamento acadêmico

Protótipo estático em HTML, CSS e JavaScript. Escolha Estudante, Orientador ou Coordenação pelos três botões de perfil. O controle de acesso é simulado no navegador com dados fictícios, e o plano é salvo localmente.

[Abrir a demonstração no GitHub Pages](https://kaike-vitorino.github.io/caostech-prototipo/)

[Ver o diagrama de casos de uso](https://kaike-vitorino.github.io/caostech-prototipo/casos-de-uso.html) com os atores e os casos UC01 a UC06 do Template 02.

## Como demonstrar os casos de teste

| Caso | Passos no protótipo |
| --- | --- |
| CT001 | Alterne entre **Estudante**, **Orientador** (O01) e **Coordenação** (C01). Confira as áreas disponíveis no menu de cada perfil. |
| CT002 | Como estudante, abra o [endereço reservado do painel de alertas](https://kaike-vitorino.github.io/caostech-prototipo/#alertas). Confira o aviso **Acesso negado** e clique em **Voltar à minha área**. |
| CT003 | Em **Recursos acadêmicos**, abra catálogo, currículo, oferta semestral, manual e guia. Confira o pré-requisito e a oferta de INF201. |
| CT004 | Em **Meu plano**, escolha E01, **INF101 concluída** e **2027.1**. Adicione INF201, salve e reabra. |
| CT005 | Restaure o plano de exemplo de **2027.1**, escolha E01 com **INF101 pendente** e tente salvar INF201. Reabra o plano anterior. |
| CT006 | Em **2027.2**, escolha E01 com **INF101 concluída** e tente salvar INF201. Confira o bloqueio por falta de oferta e reabra o plano anterior. |
| CT007 | Em **Roteiro personalizado**, escolha **E02 · Estudante transferido** e gere o roteiro. Confira a equivalência de INF101 e a sugestão de INF201 em 2027.1. |
| CT008 | Na mesma área, escolha **E03 · Dados e Software** e gere o roteiro. Confira as disciplinas dos dois blocos e a ordem respeitada entre INF201 e Engenharia de Software. |
| CT009 | Em **Progresso**, escolha E01 e alterne o histórico de encerramento entre **INF201 concluída** e **INF201 pendente**. Confira a situação do mesmo estudante nas duas variantes. |
| CT010 | No **Painel de alertas**, use **INF201 pendente**. Veja E01 no perfil de O01 e depois no de C01. A coordenação vê os desvios de Ciência da Computação, e o registro de Sistemas de Informação fica fora desse escopo. |

Para repetir um teste de plano, abra **Casos de teste do plano** e use **Restaurar plano de exemplo do semestre** com os dados desejados selecionados.

## Executar localmente

Na pasta do projeto, execute `python3 -m http.server 8000` e abra [localhost:8000](http://localhost:8000). Todo o fluxo roda no navegador, com seleção simulada de perfis.
