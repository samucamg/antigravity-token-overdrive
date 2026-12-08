# CLAUDE.md — Equipe da Hamburgueria (Chef × Ajudante Invisível)

## Metáfora Operacional: Chef × Ajudante Invisível
- **O Chef (Opus / Sonnet / Modelo Principal)**: Decisão estratégica, arquitetura de software, design de dados e validação de entregas complexas.
- **O Ajudante Invisível (Haiku / Modelo Leve / Subagente Rápido)**: Leitura de múltiplos arquivos, busca de termos, triagem de erros, execução de suites de teste e comandos locais.

## Roteamento de Modelos
- **vero-rapido / Haiku**: Leitura, busca, triagem e execução de testes.
- **vero-profundo / Opus/Sonnet**: Decisão arquitetural, design e aprovação de entregas.

## Peças e Personagens do Projeto
1. **Garçom**: Interface mobile do cardápio (`public/celular.html` + `public/celular.js`).
2. **Caixa**: API de pedidos e cálculo de totais (`src/api.js` + `src/server.js`).
3. **Arquivista**: Banco SQLite, índices e histórico de pedidos (`src/db.js` + `db/schema.sql`).
4. **Chapeiro**: Fila de preparo e comandas em tempo real (`public/cozinha.html` + `public/cozinha.js`).
5. **Locutor**: Painel de senhas e balcão de retirada (`public/balcao.html` + `public/balcao.js`).
6. **Fiscal**: Testes de regressão, pedidos duplicados e hora do rush de 22 pedidos (`tests/e2e.test.js` + `tests/entrega.test.js` + `npm test`).
7. **Motoboy**: Entrega de pedidos (`public/motoboy.html` + `public/motoboy.js`, estados `em_entrega -> entregue`).

## Comandos Essenciais
```bash
# Rodar testes do Fiscal (E2E com 3 toques < 300ms + entrega do motoboy = 9/9)
npm test

# Simular hora do rush com 20 pedidos simultâneos (PORT=4317)
$env:PORT=4317; npm run rush

# Checagem estática de sintaxe e tipos
node --check src/server.js
```

## Regras de Quota e Eficiência
- Nunca use o modelo principal para ler pastas inteiras ou despejar logs.
- Delegue buscas e pré-validações a subagentes leves antes de solicitar revisão arquitetural.
- Mantenha o contexto limpo com `.geminiignore` rigoroso.
