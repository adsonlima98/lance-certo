# Lance Certo

Análise das suas partidas de xadrez no próprio navegador, em português. Busca partidas públicas do Chess.com e do Lichess, analisa com o Stockfish e mostra onde você acertou e onde errou.

## Gerar o app

```
npm install
npm run build
```

O resultado é um único arquivo, `Lance Certo.html`. Abra com dois cliques no Chrome ou no Edge.

No Windows, dois cliques em `gerar-app.bat` fazem as duas etapas. A primeira vez baixa as dependências (cerca de 200 MB em `node_modules`, que pode ser apagada depois).

## Publicar na Vercel

Importe o repositório e publique. O `vercel.json` já define o build e a pasta `public`.

O site conta visitas e visitantes por dia com o Vercel Web Analytics (aba Analytics do projeto). O script entra só no `public/index.html`; o `Lance Certo.html` do PC não tem.

## Testar

Com o app gerado e o Chrome instalado: `node testes/partida-nova.mjs` (ou outro arquivo de `testes/`).

## Arquivos

| Arquivo | O que faz |
|---|---|
| `app.js` | Telas, navegação, fila de análise, treino e ajustes |
| `motor.js` | Stockfish em um worker, com fila por prioridade |
| `analise.js` | Classificação dos lances e explicações em português |
| `tabuleiro.js` | Tabuleiro: arrastar, clicar, setas, selos e promoção |
| `dadosJogos.js` | Chess.com, Lichess, PGN e IndexedDB |
| `aulas.js` | Aulas de abertura e montagem das linhas |
| `repertorio.js` | Mais aulas e as variações de todas elas |
| `estatisticas.mjs` | Gera `aberturas/respostas.json`: o que jogadores de 800 a 1600 respondem em cada posição |
| `dados.mjs` | Gera `livro.json` (nomes das aberturas em português) e `pecas.json` |
| `montar.mjs` | Junta tudo em um HTML |
| `testes/` | Testes no Chrome com Playwright |

## Licença e créditos

GPL v3 ou posterior, exigida pelo Stockfish.

- Stockfish.js 19, (c) Chess.com, LLC e autores do Stockfish: https://github.com/nmrugg/stockfish.js (GPL v3)
- chess.js, (c) Jeff Hlywa (BSD 2-Clause)
- Peças de Colin M.L. Burnett (GPL v2 ou posterior)
- Nomes de aberturas: https://github.com/lichess-org/chess-openings (CC0)
- Estatística de respostas: https://database.lichess.org (CC0)
- Fonte Archivo (SIL OFL 1.1)

Projeto independente, sem vínculo com Chess.com ou Lichess.
