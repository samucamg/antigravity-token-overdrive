# CLAUDE.md — Equipe da Hamburgueria (Chef × Ajudante Invisível)

## Metáfora Operacional: Chef × Ajudante Invisível
- **O Chef (Opus / Sonnet / Modelo Principal)**: Decisão estratégica, arquitetura de software, design de dados e validação de entregas complexas.
- **O Ajudante Invisível (Haiku / Modelo Leve / Subagente Rápido)**: Leitura de múltiplos arquivos, busca de termos, triagem de erros, execução de suites de teste e comandos locais.

## Peças e Personagens do Projeto
1. **Garçom**: Interface mobile do cardápio (`public/celular.html` + `public/celular.js`).
2. **Caixa**: API de pedidos e cálculo de totais (`src/api.js` + `src/server.js`).
3. **Arquivista**: Banco SQLite, índices e histórico de pedidos (`src/db.js` + `db/schema.sql`).
4. **Chapeiro**: Fila de preparo e comandas em tempo real (`public/cozinha.html` + `public/cozinha.js`).
5. **Locutor**: Painel de senhas e balcão de retirada (`public/balcao.html` + `public/balcao.js`).
6. **Fiscal**: Testes de regressão, pedidos duplicados e hora do rush de 20 pedidos (`tests/e2e.test.js` + `npm run rush`).

## Comandos Essenciais
```bash
# Rodar testes do Fiscal (duplicação e rush)
npm run rush

# Checagem estática de sintaxe e tipos
node --check src/server.js
```

## Regras de Quota e Eficiência
- Nunca use o modelo principal para ler pastas inteiras ou despejar logs.
- Delegue buscas e pré-validações a subagentes leves antes de solicitar revisão arquitetural.
- Mantenha o contexto limpo com `.geminiignore` rigoroso.
