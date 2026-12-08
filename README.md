# Antigravity Token Overdrive — O Desafio dos 6 Agentes

> **Minha cota do Antigravity acabava em menos de 2 horas. Hoje eu programo por 5.**

![Antigravity Token Overdrive — O Desafio da Hamburgueria](assets/brand/hero.webp)

[Abrir o desafio dos 6 agentes](index.html?preset=video&origem=gh-readme) · [Lista de espera do Vero Hub](https://tutoria.br5.com.br/vero-hub/lista?origem=gh-readme) · [English version (README-en.md)](README-en.md)

---

## O Relato do Autor

Antes, programando com o agente padrão do Google Antigravity, a minha cota da conta Pro acabava em menos de 2 horas de trabalho intenso. A sensação era de estar sempre pisando em ovos com medo do temido erro 429 de cota esgotada.

Resolvi testar uma abordagem diferente: e se colocássemos uma equipe de seis agentes do `/swarm` para construir um sistema completo — uma hamburgueria com cardápio mobile, API assíncrona, banco de dados SQLite, painel da cozinha ao vivo, painel de senhas no balcão e uma bateria rigorosa de testes com hora do rush — sem estourar a cota?

A solução foi simples, mas transformadora. Hoje eu programo por mais de 5 horas seguidas mantendo a utilização da cota abaixo de 70%. Mais de 50 colegas desenvolvedores repetiram o mesmo teste em seus próprios projetos com o mesmo ganho de autonomia.

---

## Chef × Ajudante Invisível: A Metáfora Central

A grande virada de chave foi perceber uma coisa óbvia:

> **"Eu tava pagando um chef cinco estrelas pra descascar batata."**

Quando você pede para o modelo principal (o modelo Pro, mais pesado e caro) vasculhar seu disco, ler 15 arquivos, abrir dependências e procurar onde está uma função, você está gastando a cota mais preciosa do seu dia com trabalho puramente mecânico.

- **O Chef (Modelo Principal / Pro)**: Fica focado exclusivamente no que exige inteligência profunda — desenhar a arquitetura, validar regras de negócio críticas e assinar a entrega final do código.
- **O Ajudante Invisível (Modelo Leve / flash-lite)**: Faz todo o trabalho braçal de graça ou a custo quase nulo — busca arquivos com ripgrep, lê trechos, roda testes locais no terminal e filtra apenas o que realmente interessa antes de incomodar o Chef.

---

## Os 6 Agentes da Hamburgueria

No desafio do vídeo, a hamburgueria é erguida por seis agentes coordenados:

1. **Garçom**: Constrói o cardápio interativo para celular (`public/celular.html` + `public/celular.js`), calculando combos e adicionais.
2. **Caixa**: Constrói a API REST assíncrona de pedidos (`src/api.js` + `src/server.js`) com cálculo de cupons e descontos.
3. **Arquivista**: Modela e isola o banco SQLite e o histórico de pedidos (`src/db.js` + `db/schema.sql`).
4. **Chapeiro**: Cria a tela da cozinha em tempo real (`public/cozinha.html` + `public/cozinha.js`) com filas por etapa (chapa, montagem, pronto).
5. **Locutor**: Desenvolve o painel do balcão (`public/balcao.html` + `public/balcao.js`) para TVs, com histórico e chamada sonora das senhas.
6. **Fiscal**: Executa a bateria de validação (`tests/e2e.test.js` + `npm run rush`), garantindo idempotência (sem pedidos duplicados) e testando a hora do rush com 20 pedidos simultâneos.

---

## Os 5 Laboratórios do Simulador

O repositório contém um laboratório estático completo, 100% autocontido, sem dependências e sem compilação:

1. **01 Corrida (Replay Interativo)**: Compare a Rota A (o modelo principal lê todos os arquivos) contra a Rota B (triagem pelo ajudante invisível + decisão cirúrgica do Chef). Ative a "Tempestade de 429" para simular o comportamento sob estresse.
2. **02 Planner (Calculadora de Cota)**: Planeje o orçamento diário de chamadas e volume de tarefas por worker. Use o botão **Meu Setup** para gerar permalinks compartilháveis com os seus parâmetros de equipe, diferenciando-os do cenário de referência do Samuel.
3. **03 Subagentes (Matriz das 6 Peças)**: Configure quem lê, quem implementa e quem revisa cada uma das 6 peças do projeto. Copie ou baixe na hora regras prontas para Antigravity, Claude Code e Codex.
4. **04 Desafio 429 (Simulação de Turnos)**: Administre uma janela de 8 horas e 6 unidades de cota. Conclua as entregas da hamburgueria equilibrando decisões do Chef e triagens do ajudante, e baixe um cartão PNG comprovando sua sobrevivência.
5. **05 Auditor (Análise Estática Local)**: Cole arquivos de configuração combinados (`[GEMINI.md]` e `[mcp_config.json]`) para auditar contagem de regras, estimativa de tokens e detecção preventiva de segredos, com processamento 100% em memória no seu navegador (sem nenhum envio de rede).

---

## Copiar as Regras Prontas (Templates)

Você pode baixar os templates de configuração limpa diretamente na pasta [templates/](templates/):

- [`templates/GEMINI.md`](templates/GEMINI.md): Regras de ouro para agentes Antigravity (Chef no topo, ajudante na base).
- [`templates/CLAUDE.md`](templates/CLAUDE.md): Instruções de camadas para Claude Code (`vero-rapido` x `vero-profundo`).
- [`templates/.geminiignore`](templates/.geminiignore): Lista de exclusões rigorosas para evitar que caches, bancos e logs saturem o contexto.
- [`templates/mcp_config.clean.example.json`](templates/mcp_config.clean.example.json): Exemplo mínimo de configuração MCP com escopo seguro.

---

## Como Rodar Localmente

Este projeto é puramente estático (HTML, CSS e JavaScript puros). Não precisa de Node.js, npm, bundlers ou build.

Basta iniciar qualquer servidor web local na raiz do projeto:

```bash
# Com Python 3
python -m http.server 8000

# Ou abra direto o index.html no seu navegador
```

Acesse em seu navegador:
- [http://localhost:8000](http://localhost:8000)
- [http://localhost:8000/index.html?preset=video&origem=gh-readme](http://localhost:8000/index.html?preset=video&origem=gh-readme) (abre direto no desafio dos 6 agentes)

Compatível nativamente com **Antigravity**, **Claude Code** e **Codex**.

---

## Validação e Qualidade de Código

Para garantir conformidade de segurança e qualidade sem chamadas externas de rede:

```bash
# Validar conformidade estática (sem scripts/estilos/imagens externas)
python tools/check_static.py .

# Verificar consistência de todos os links internos
python tools/check_links.py .
```
