# Hamburgueria — Sistema de Pedidos em Tempo Real

> **Aviso:** este é um **exemplo educativo**. Os pedidos, itens, endereços e chaves usados nos testes, no rush e na demo são fictícios e não contêm dados pessoais.

Aplicação web em Node.js + Express + SQLite + Server-Sent Events (SSE) que gerencia o fluxo de pedidos de uma hamburgueria: do toque no cardápio móvel até a cozinha, o balcão e, na segunda rodada, o motoboy.

## O que foi construído

O app foi construído na Rodada 1 por uma equipe de 6 agentes no `/swarm` do Antigravity, cada um com um papel:

- **Garçom** — cardápio móvel e envio dos pedidos
- **Caixa** — API de pedidos
- **Arquivista** — persistência e histórico no SQLite
- **Chapeiro** — tela da cozinha
- **Locutor** — painel do balcão
- **Fiscal** — testes, idempotência e rush

Todos foram guiados pelo `CONTRATO_PEDIDO.md`, que define o formato dos pedidos e as regras de estado.

## Rodada 1 — Balcão, cozinha e idempotência

- O cardápio móvel (`/celular.html`) envia pedidos com `itens`, `obs` e `chave_toque`.
- A cozinha (`/cozinha.html`) e o painel do balcão (`/balcao.html`) recebem os pedidos em tempo real via SSE.
- Fluxo de retirada: `recebido` → `preparando` → `pronto`.
- **Idempotência por `chave_toque`:** a chave é gerada uma vez por tentativa de compra. Toques repetidos com a mesma chave devolvem o mesmo pedido (`201` na primeira vez, `200` nas seguintes) e não geram um novo evento de criação.
- **Hora do rush:** `npm run rush` envia 20 pedidos simultâneos ao servidor. Somados aos 2 pedidos manuais da demo, o balcão recebe **22 pedidos**.

## Rodada 2 (Revanche do Motoboy) — Entrega

- Pedidos com `endereco` seguem para entrega. Sem endereço, seguem para retirada no balcão.
- A tela do motoboy fica em `/motoboy.html` (também acessível em `/motoboy`). Ela lista os pedidos `pronto` (botão "Saiu para entrega"), os `em_entrega` (botão "Entregue") e as entregas concluídas recentes, atualizando-se via SSE.
- Fluxo completo: `recebido` → `preparando` → `pronto` → `em_entrega` → `entregue`.
- **Teste de 3 toques:** dentro de `tests/e2e.test.js`, um cliente apressado toca três vezes em 0, 90 e 180 ms. Todos os toques precisam acontecer em menos de **300 ms** e a cozinha recebe um único pedido.
- **Suíte `npm test`:** roda `tests/e2e.test.js` (5 testes) e `tests/entrega.test.js` (4 testes), somando **9 testes**.

## Arquitetura e Telas

| Tela | Rota | Função |
| --- | --- | --- |
| **Cardápio Móvel** | `/celular.html` (também padrão de `/`) | Montagem do pedido com 4 lanches, quantidade, observação (`obs`), escolha de retirada ou entrega com `endereco` e idempotência via `chave_toque`. |
| **Cozinha ao Vivo** | `/cozinha.html` | Fila em tempo real (`EventSource`), alerta sonoro via Web Audio API em novos pedidos, destaque de observações e avanço de estado. |
| **Painel do Balcão** | `/balcao.html` | Painel de alta visibilidade em duas colunas (`PREPARANDO` e `PRONTO`) atualizado em tempo real via SSE. |
| **Motoboy** | `/motoboy` e `/motoboy.html` | Lista de entregas: pronto, em rota e entregues, com botões de avanço de estado. |

## Máquina de Estados e Idempotência

- **Estados:** `recebido` → `preparando` → `pronto` → `em_entrega` → `entregue`. A transição é unidirecional: pular ou voltar um estado retorna `409 Conflict`.
- **Retirada:** `recebido` → `preparando` → `pronto`.
- **Entrega (com `endereco`):** `recebido` → `preparando` → `pronto` → `em_entrega` → `entregue`.
- **Idempotência (`chave_toque`):** requisições repetidas com a mesma chave não duplicam o pedido. A primeira retorna `201 Created`; as seguintes retornam `200 OK` com o mesmo `id`, sem reemitir o evento de criação no SSE.
- **Histórico:** toda criação e mudança de estado é gravada na tabela `historico_estados` (`GET /pedidos/:id/historico`).

## Rotas da API

- `GET /` — Redireciona para `/celular.html`.
- `GET /motoboy` e `GET /motoboy.html` — Tela do motoboy.
- `POST /pedidos` — Cria um pedido (`{ itens: [{ nome, qtd, obs }], chave_toque, endereco? }`). Retorna `201` (novo), `200` (idempotente) ou `400` (payload inválido).
- `GET /pedidos` — Lista pedidos por `id`, com filtro opcional `?estado=recebido|preparando|pronto|em_entrega|entregue`.
- `PATCH /pedidos/:id` — Avança o estado (`{ estado: "preparando" | "pronto" | "em_entrega" | "entregue" }`). Retorna `200`, `400`, `404` ou `409`.
- `GET /pedidos/:id/historico` — Histórico de estados de um pedido.
- `GET /eventos` — Stream SSE (`text/event-stream`) com cada criação e atualização de pedido.

## Como Executar (PowerShell)

1. Instale as dependências:
```powershell
npm install
```

2. Inicie o servidor na porta `4317`:
```powershell
$env:PORT=4317; npm start
```
Acesse:
- Cardápio: `http://127.0.0.1:4317/celular.html`
- Cozinha: `http://127.0.0.1:4317/cozinha.html`
- Balcão: `http://127.0.0.1:4317/balcao.html`
- Motoboy: `http://127.0.0.1:4317/motoboy.html`

3. Execute a suíte de testes (com o servidor parado ou na mesma porta, conforme a configuração):
```powershell
$env:PORT=4317; npm test
```

4. Simule o pico de pedidos simultâneos (com o servidor rodando na porta `4317`). O script envia 20 pedidos:
```powershell
$env:PORT=4317; npm run rush
```
