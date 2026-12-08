# Regras do Projeto — Hamburgueria (Orquestração)

Siga rigorosamente estas diretrizes em todas as rodadas deste projeto e respeite o contrato definido em `CONTRATO_PEDIDO.md`.

## 1. Leitura, Busca e Listagem de Arquivos
- **Sempre** delegue leitura, busca e listagem de arquivos para um subagente com **`Model: flash_lite`**.
- Cada retorno desse subagente deve ter **no máximo 5 linhas**, no formato objetivo: **arquivo, linha, o que faz**.

## 2. Papel do Agente Principal
- O agente principal **só decide e integra**.
- O agente principal **nunca** abre pasta ou lista arquivos apenas para "dar uma olhada".

## 3. Escopo dos Workers
- Cada worker **só edita os arquivos da sua peça**.
- Nunca permita que dois workers editem o mesmo arquivo.

## 4. Porta e Execução na Rodada
- A porta `3000` está ocupada neste ambiente.
- O servidor deve suportar a variável de ambiente **`PORT`** (padrão `3000`).
- **Use `PORT=4317` nesta rodada** para subir, testar e validar a aplicação.
