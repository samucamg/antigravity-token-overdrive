# Contrato de Pedido — Hamburgueria

Fonte única de verdade para o modelo de dados, regras de estado, idempotência, API HTTP/SSE e stack da aplicação.

## Modelo de Dados (`Pedido`)

```json
{
  "id": 27,
  "itens": [
    {
      "nome": "X-Bacon",
      "qtd": 2,
      "obs": "Sem cebola"
    }
  ],
  "estado": "recebido",
  "criado_em": "2026-12-08T13:35:00.000Z",
  "chave_toque": "550e8400-e29b-41d4-a716-446655440000",
  "endereco": null
}
```

- **`id`**: inteiro sequencial autoincremental (exibido na interface como `#027`, com preenchimento à esquerda para 3 dígitos, ex.: `#001`, `#027`, `#105`).
- **`itens`**: array não vazio de objetos `{ nome, qtd, obs }`:
  - `nome` (`string`): nome do item.
  - `qtd` (`integer` >= 1): quantidade solicitada.
  - `obs` (`string`, opcional / `""`): observações do cliente.
- **`estado`**: `"recebido"` | `"preparando"` | `"pronto"` | `"em_entrega"` | `"entregue"`.
- **`criado_em`**: timestamp ISO-8601 da criação do pedido.
- **`chave_toque`**: UUID (`string`) único para garantir idempotência do pedido.
- **`endereco`**: `string | null` (opcional, padrão `null`). Quando preenchido, indica pedido para entrega em domicílio; quando `null` ou omitido, indica retirada no balcão.

## Máquina de Estados

```text
Retirada no balcão: recebido → preparando → pronto
Entrega (com endereco): recebido → preparando → pronto → em_entrega → entregue
```

- Todo pedido nasce no estado `recebido`.
- Transições válidas são estritamente unidirecionais (o estado **nunca volta**):
  - `recebido` → `preparando`
  - `preparando` → `pronto`
  - `pronto` → `em_entrega` (opcional, fluxo de entrega)
  - `em_entrega` → `entregue` (opcional, fluxo de entrega)
- O fluxo de retirada no balcão encerra normalmente em `pronto`.
- Tentativas de retroceder ou pular/invalidar transições devem ser rejeitadas pela API (ex.: `409 Conflict` ou `400 Bad Request`).

## Idempotência (`chave_toque`)

- A `chave_toque` é um UUID gerado **uma única vez por tentativa de compra** (quando o carrinho é montado) e reaproveitado em todo toque repetido no botão **"Pedir"** até a confirmação chegar.
- Uma nova `chave_toque` só nasce quando o cliente iniciar o **próximo pedido** (após confirmação ou montagem de novo carrinho).
- A API trata `chave_toque` como única (`UNIQUE` no banco): se uma requisição `POST /pedidos` chegar com uma `chave_toque` já registrada, a API **ignora a duplicata** (não cria novo registro e retorna o pedido já existente com `200 OK`).
- Regra de ouro: **dois toques = 1 pedido**.

## API HTTP & SSE

### `POST /pedidos`
Cria um novo pedido (ou retorna o pedido existente caso `chave_toque` já tenha sido recebida).
- **Body JSON**: `{ itens: [{ nome, qtd, obs }], chave_toque, endereco?: string | null }`
- **Respostas**:
  - `201 Created`: pedido criado (retorna o objeto `Pedido` completo e emite evento SSE).
  - `200 OK`: `chave_toque` repetida — pedido duplicado ignorado (retorna o objeto `Pedido` já existente, sem duplicar nem reemitir criação).
  - `400 Bad Request`: payload inválido (`itens` vazio/inválido ou `chave_toque` ausente).

### `GET /pedidos?estado=`
Lista pedidos.
- **Query param opcional `estado`**: filtra por `recebido`, `preparando`, `pronto`, `em_entrega` ou `entregue`. Quando omitido ou vazio, retorna todos os pedidos.
- **Resposta**: `200 OK` com array JSON de objetos `Pedido`.

### `PATCH /pedidos/:id`
Avança o estado de um pedido existente.
- **Body JSON**: `{ "estado": "preparando" | "pronto" | "em_entrega" | "entregue" }`
- **Respostas**:
  - `200 OK`: pedido atualizado (emite evento SSE com a mudança).
  - `404 Not Found`: pedido não encontrado.
  - `400 Bad Request` / `409 Conflict`: transição inválida (ex.: tentar voltar estado ou estado desconhecido).

### `GET /eventos`
Stream Server-Sent Events (`Content-Type: text/event-stream`) transmitindo cada mudança de pedido em tempo real (criação e atualização de estado).
- Cada evento enviado inclui os dados atualizados do pedido em JSON (`data: {...}\n\n`).

### Telas / Rotas Web
- `/celular.html` (Cardápio mobile com escolha **Retirar no balcão** ou **Entregar** + endereço e `chave_toque`).
- `/cozinha.html` (Cozinha).
- `/balcao.html` (Balcão).
- `/motoboy` e `/motoboy.html` (Lista de entregas ao vivo via `GET /eventos` SSE e transições via `PATCH /pedidos/:id`).

## Stack e Runtime

- **Backend**: Node.js 20 + Express + `better-sqlite3`.
- **Frontend**: HTML, CSS e JavaScript puros (**sem framework de front**).
- **Porta**: padrão `3000`, com suporte obrigatório à variável de ambiente `PORT` (`process.env.PORT || 3000`).
