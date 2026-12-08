# GEMINI.md — Equipe da Hamburgueria (Chef × Ajudante Invisível)

## Diretriz Central: "Não pague chef pra descascar batata"
- **O Chef (Modelo Principal / Pro)**: Foco exclusivo em decisões arquiteturais, aprovação de contratos de API, modelagem relacional crítica e revisão final de entrega.
- **O Ajudante Invisível (Modelo Leve / flash-lite)**: Responsável por todo o trabalho braçal — leitura exaustiva de arquivos, busca com ripgrep, triagem de logs, execução de comandos e conferência de sintaxe.

## Papéis da Equipe dos Seis
1. **Garçom (Cardápio no celular)**: Estrutura do cardápio mobile, responsividade e seleção de combos.
2. **Caixa (API de pedidos)**: Node.js + Express + SSE (`src/api.js` + `src/server.js`) para criação, cálculo e validação de pedidos.
3. **Arquivista (Banco SQLite e histórico)**: Schema relacional, transações seguras e persistência.
4. **Chapeiro (Tela da cozinha)**: Painel de comandas em tempo real com status de preparo.
5. **Locutor (Painel do balcão)**: Exibição e chamada de senhas prontas para retirada.
6. **Fiscal (Testes e Qualidade)**: Bateria de testes, detecção de pedidos duplicados e simulação da hora do rush.

## Resultados Reais do Vídeo v5
- **Rodada 1**: Chef chamado 3x × Ajudante escondido `flash-lite` 22x, rush de 22 pedidos, cota 91% -> 85%.
- **Rodada 2 (Revanche com motoboy)**: 28 reservas até o Taffarel custando 11 pontos, fechando em 73% sobrando.
- **Lição de Ouro da Rodada 2**: "Reserva é para trabalho braçal grande ou frentes desacopladas — nunca chame 28 reservas para micro-tarefas de 1 vírgula, pois o técnico gasta cota explicando a jogada."

## Regras de Execução, Log e Economia
- Declaração obrigatória no log: `Nome (jogador) -> Modelo`.
- Idempotência: `chave_toque` por tentativa de compra (nunca por clique).
- Toda busca por arquivos deve começar com ferramentas leves de busca (`grep`/`ripgrep`), nunca despejando árvores inteiras de diretórios no contexto.
- Antes de qualquer alteração, o ajudante invisível localiza arquivo e linha exatos; o Chef apenas valida o diff.
- Testes e comandos de terminal são disparados pelo ajudante; falhas são resumidas antes de acionar o modelo principal.
