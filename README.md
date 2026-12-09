# CAOSTECH · Protótipo de aconselhamento acadêmico

Protótipo estático em HTML, CSS e JavaScript. Os perfis e dados acadêmicos são fictícios. O plano é salvo no armazenamento local do navegador.

[Abrir a demonstração no GitHub Pages](https://kaike-vitorino.github.io/caostech-prototipo/)

[Ver o diagrama de casos de uso](https://kaike-vitorino.github.io/caostech-prototipo/casos-de-uso.html) com os atores e os casos UC01 a UC06 do Template 02.

## Como apresentar

1. No perfil **Estudante**, mantenha o semestre **2027.1**. O estudante E01 começa com Matemática Discreta no plano salvo.
2. Adicione **INF201 (Estruturas de Dados)** e clique em **Salvar plano**. A tela informa que INF101 (Fundamentos de Programação) precisa ser concluída antes.
3. Clique em **Reabrir plano salvo** para confirmar que Matemática Discreta continua no plano. Esse é o caso de teste CT005 do cenário CE03.
4. Adicione **Redes de Computadores** e tente salvar para ver o bloqueio por falta de oferta em 2027.1. Reabra o plano salvo, adicione **Banco de Dados I** e salve para demonstrar uma gravação válida.
5. Alterne para **Orientador** e **Coordenação** para consultar os desvios de um semestre anterior.

## Executar localmente

Na pasta do projeto, execute `python3 -m http.server 8000` e abra [localhost:8000](http://localhost:8000). Todo o fluxo roda no navegador, com seleção simulada de perfis.
