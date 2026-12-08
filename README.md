<div align="center">

<a href="https://samucamg.github.io/antigravity-token-overdrive/?preset=video&origem=gh-readme">
  <img src="assets/brand/hero.webp" alt="Antigravity Token Overdrive — Chef 3 x 22 Ajudante, cota Pro terminando em 73%" width="100%"/>
</a>

# ⚡ Antigravity Token Overdrive

### **Minha conta Pro não aguentava 2 horas. Hoje programo 5 horas e ainda sobra 73% da cota.**

<p align="center">
  <a href="https://samucamg.github.io/antigravity-token-overdrive/?preset=video&origem=gh-readme"><img src="https://img.shields.io/badge/Simulador_ao_Vivo-GitHub_Pages-8CEABB?style=for-the-badge&logo=googlechrome&logoColor=0B1021" alt="Abrir simulador ao vivo"></a>
  <a href="#-placar-real-do-v%C3%ADdeo-91--85--73"><img src="https://img.shields.io/badge/Cota_Restante-91%25_%E2%86%92_73%25-22C55E?style=for-the-badge" alt="Placar de cota 91% para 73%"></a>
  <a href="#-o-desafio-da-hamburgueria-2-rodadas"><img src="https://img.shields.io/badge/Desafio-Chef_3_%C3%97_22_Ajudante-68E8F4?style=for-the-badge" alt="Chef 3 vs 22 Ajudante"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Licen%C3%A7a-MIT-BAC0FF?style=for-the-badge" alt="Licença MIT"></a>
</p>

<p align="center">
  🇧🇷 <strong>Português (Brasil)</strong> · <a href="README-en.md">🇺🇸 English</a>
</p>

<p align="center">
  <a href="#-placar-real-do-v%C3%ADdeo-91--85--73">Placar Real (91% → 73%)</a> ·
  <a href="#-o-desafio-da-hamburgueria-2-rodadas">Hamburgueria + Revanche</a> ·
  <a href="#-os-6-laborat%C3%B3rios-interativos">6 Laboratórios</a> ·
  <a href="#-copiar-as-regras-prontas-templates">Templates Prontos</a> ·
  <a href="#-ecossistema-e-reposit%C3%B3rios-do-v%C3%ADdeo">Ecossistema</a>
</p>

[**🕹️ Abrir Simulador Interativo (GitHub Pages)**](https://samucamg.github.io/antigravity-token-overdrive/?preset=video&origem=gh-readme) · [**🍔 Ver Código Real da Hamburgueria**](examples/hamburgueria-6-agentes/README.md) · [**🧲 Lista de Espera do Vero Hub**](https://tutoria.br5.com.br/vero-hub/lista?origem=gh-readme)

</div>

---

> [!IMPORTANT]
> **Este laboratório, os templates (`GEMINI.md`, `CLAUDE.md`, `.geminiignore`) e o app completo da hamburgueria são 100% gratuitos e open source (MIT).**
> Eles ensinam a separar trabalho mecânico de decisão arquitetural sem gastar cota do modelo principal à toa — funciona no **Google Antigravity**, **Claude Code** e **OpenAI Codex**.

---

## 📊 Placar Real do Vídeo (91% → 85% → 73%)

Antes, abrindo o `/swarm` com o agente padrão no Google Antigravity, minha conta Pro batia erro `HTTP 429` em menos de **2 horas**. Hoje programo **5 horas seguidas** mantendo folga na janela. No vídeo oficial, gravamos **duas rodadas completas de código real** na mesma janela de 5 horas:

| Etapa gravada no vídeo | O que foi construído | Chamadas e escala | Custo na janela de 5h | Resultado verificado |
| :--- | :--- | :--- | :---: | :--- |
| **Início da sessão** | Ambiente limpo + `CONTRATO_PEDIDO.md` | Conta Pro pronta | **91%** livres | Base de referência |
| **Rodada 1 · Hamburgueria** | 6 agentes (`/swarm`): Garçom, Caixa, Arquivista, Chapeiro, Locutor e Fiscal | **Chef 3 × 22 Ajudante** (`flash-lite` escondido) · Rush **22 pedidos** | **-6 pts** (foi a **85%**) | 6/6 entregas · 0 duplicidades |
| **Rodada 2 · Revanche Motoboy** | Entrega em domicílio (`em_entrega → entregue` na *Rua dos Craques*) | Técnico se empolgou e chamou **28 reservas até o Taffarel** | **-11 pts** (fechou em **73%**) | `8/8` testes + bug cômico `"retire agora"` |
| **Estrangeiros & O VAR** | Teste dos 3 toques `< 300ms` + auditoria de segurança + 2ª opinião | **Claude Code** (`9/9`) + **Codex** (`0` furos) + **DeepSeek VAR** (`Chat Bridge`) | Sem cota da IDE no VAR | VAR errou *"chave por clique"*; venceu `chave_toque` |

> [!TIP]
> **A Lição de Ouro da Rodada 2:** a revanche com **28 reservas** gastou quase o dobro da primeira rodada inteira (11 pontos contra 6), porque o técnico gastou cota explicando a jogada para cada jogador no banco.
> **Reserva é para trabalho braçal grande ou frentes independentes — não para cada vírgula.**

---

## 🍔 Chef × Ajudante Invisível: Como Funciona na Prática

```mermaid
flowchart LR
    Contrato["CONTRATO_PEDIDO.md<br/>Estados + chave_toque"] --> Tecnico["Coordenador / Chef (#10)<br/>Pelé &amp; Tostão · 3 decisões"]
    Tecnico -->|"Leitura, grep e testes (22x)"| Lateral["Ajudante Escondido (Cafu)<br/>flash-lite / vero-rapido"]
    Tecnico -->|"Frentes paralelas"| Swarm["Garçom · Caixa · Arquivista<br/>Chapeiro · Locutor · Fiscal · Motoboy"]
    Swarm -->|"HTTP 429? Entra o banco"| Reservas["Clubes &amp; Reservas (Vero Hub)<br/>DeepSeek · Groq · OpenRouter · AI Studio · OmniRoute"]
    Swarm -->|"Lance polêmico (< 300ms)"| VAR["O VAR das IAs (Chat Bridge)<br/>DeepSeek Web · Claude Code 9/9 · Codex 0 furos"]
```

---

## 🖼️ Galeria Visual & Simulações do Vídeo

<table>
  <tr>
    <td width="50%"><img src="assets/brand/arquitetura-6-agentes.webp" alt="Diagrama das 6 estações da hamburgueria conectadas por SSE e rush de 22 pedidos" width="100%"/></td>
    <td width="50%"><img src="assets/brand/selecao-escalacao.webp" alt="Escalação tática no Vero Hub com Pelé/Tostão no ataque, Cafu na lateral e banco de reservas 429" width="100%"/></td>
  </tr>
  <tr>
    <td align="center"><b>1. A Hamburgueria dos 6 Agentes (SSE + SQLite)</b><br/><sub>Garçom, Caixa, Arquivista, Chapeiro, Locutor e Fiscal no rush de 22 pedidos.</sub></td>
    <td align="center"><b>2. A Escalação no Vero Hub (Seleção IA)</b><br/><sub>Pelé e Tostão decidem; Cafu corre a lateral; Raí, Gabigol e Falcão seguram os 429.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/brand/revanche-motoboy-var.webp" alt="Revanche do motoboy com 28 reservas e árbitro VAR verificando UUID de idempotência" width="100%"/></td>
    <td width="50%"><img src="assets/sims/rush-quota-sim.gif" alt="Animação mostrando 22 pedidos no rush enquanto a barra de cota Pro termina em 73%" width="100%"/></td>
  </tr>
  <tr>
    <td align="center"><b>3. A Revanche (28 Reservas) &amp; O VAR das IAs</b><br/><sub>Motoboy na Rua dos Craques + DeepSeek no Chat Bridge auditando <code>chave_toque</code>.</sub></td>
    <td align="center"><b>4. Telemetria do Rush: 91% → 73% Sobrando</b><br/><sub>Animação gerada via Higgsfield ilustrando a drenagem mínima na janela de 5 horas.</sub></td>
  </tr>
</table>

### Diagramas Vetoriais Animados (Simulador Local)

<table>
  <tr>
    <td width="50%"><img src="assets/sims/roteamento.svg" alt="Placar Real: Chef 3 x 22 Ajudante Escondido" width="100%"/></td>
    <td width="50%"><img src="assets/sims/paralelismo.svg" alt="Enxame dos 6 Agentes e Revanche do Motoboy" width="100%"/></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/sims/contexto-isolado.svg" alt="Contexto Isolado e Lição dos 28 Reservas" width="100%"/></td>
    <td width="50%"><img src="assets/sims/segunda-opiniao.svg" alt="O VAR das IAs: chave_toque vs chave por clique" width="100%"/></td>
  </tr>
</table>

---

## 🧪 Os 6 Laboratórios Interativos

O repositório entrega uma aplicação web estática autocontida (zero dependências externas, CSP estrita e funcionamento offline via `index.html`):

| Lab | Nome | O que você testa na prática |
| :--- | :--- | :--- |
| **01** | [**Corrida · Chef × Ajudante**](https://samucamg.github.io/antigravity-token-overdrive/#corrida) | Replay em tempo real das 6 entregas + botão **Tempestade de 429**. |
| **02** | [**Planner & Meu Setup**](https://samucamg.github.io/antigravity-token-overdrive/#planner) | Calcula economia diária e gera permalink compartilhável com **Meu Setup**. |
| **03** | [**Matriz das 6 Peças**](https://samucamg.github.io/antigravity-token-overdrive/#subagentes) | Define quem lê, escreve e revisa cada peça e exporta `GEMINI.md` e `CLAUDE.md`. |
| **04** | [**Desafio 429**](https://samucamg.github.io/antigravity-token-overdrive/#desafio) | Administre 8h e 6 unidades de cota no rush dos 22 pedidos e baixe seu cartão PNG. |
| **05** | [**Auditor Local**](https://samucamg.github.io/antigravity-token-overdrive/#auditor) | Audita tokens estimados e detecta chaves/segredos localmente em memória. |
| **06** | [**Escalação, Revanche & VAR**](https://samucamg.github.io/antigravity-token-overdrive/#escalacao) | Simula a Rodada 1 (`-6 pts`), Rodada 2 com 28 reservas (`-11 pts`), Clubes e o **teste dos 3 toques (`< 300ms`) do VAR**. |

---

## 📂 Código Real da Hamburgueria (`examples/hamburgueria-6-agentes/`)

O código completo que os agentes construíram nas duas rodadas do vídeo agora está incluído neste repositório em [`examples/hamburgueria-6-agentes/`](examples/hamburgueria-6-agentes/README.md):

- **Contrato único**: [`CONTRATO_PEDIDO.md`](examples/hamburgueria-6-agentes/CONTRATO_PEDIDO.md) (`recebido → preparando → pronto → em_entrega → entregue`, `chave_toque` `UNIQUE`).
- **Backend + SSE + SQLite**: `src/server.js`, `src/api.js`, `src/db.js`, `db/schema.sql`.
- **4 Interfaces ao Vivo**: `public/celular.html`, `public/cozinha.html`, `public/balcao.html` e `public/motoboy.html` (da revanche!).
- **9 Testes E2E Reais**: `tests/e2e.test.js` (5 testes, incluindo os **3 toques em 0, 90 e 180 ms < 300 ms** do Claude Code) + `tests/entrega.test.js` (4 testes da entrega por motoboy).

---

## 📋 Copiar as Regras Prontas (Templates)

Pasta [`templates/`](templates/):

- [`templates/GEMINI.md`](templates/GEMINI.md) — Regra de ouro Chef × Ajudante Escondido + lição da Rodada 2 + declaração obrigatória `Nome -> Modelo`.
- [`templates/CLAUDE.md`](templates/CLAUDE.md) — Roteamento `Haiku / vero-rapido` × `Opus / vero-profundo`, suíte `npm test` (9/9) e `npm run rush`.
- [`templates/.geminiignore`](templates/.geminiignore) — Bloqueio de `node_modules/`, bancos `.sqlite`, logs e caches para não inflar o contexto.
- [`templates/GEMINI_RULES_ECONOMIA.md`](templates/GEMINI_RULES_ECONOMIA.md) — Resumo enxuto de economia de cota.
- [`templates/mcp_config.clean.example.json`](templates/mcp_config.clean.example.json) — Exemplo mínimo e seguro de `mcp_config.json`.

---

## 📦 Repositórios do Vídeo & Ecossistema Overdrive

| Projeto | Papel no vídeo / Ecossistema | Link |
| :--- | :--- | :--- |
| **Antigravity Token Overdrive** | Laboratório "Monte sua Escalação", templates e código da hamburgueria (este repo) | [**GitHub Pages Ao Vivo**](https://samucamg.github.io/antigravity-token-overdrive/?preset=video&origem=gh-readme) |
| **Chat Bridge Overdrive** | Ponte MCP local para consultar o **VAR (DeepSeek web)** e outros 8 chats sem gastar cota da IDE | [**samucamg/chat-bridge-overdrive**](https://github.com/samucamg/chat-bridge-overdrive) |
| **OmniRoute** | Agregador open-source (MIT) citado na escalação com centenas de modelos/provedores | [**diegosouzapw/OmniRoute**](https://github.com/diegosouzapw/OmniRoute) |
| **Vero Hub** | Piloto automático com troca de conta aos 85%, pool Free+PRO e chaves locais criptografadas | [**samucamg/Vero-Hub**](https://github.com/samucamg/Vero-Hub) · [**Lista de Espera**](https://tutoria.br5.com.br/vero-hub/lista?origem=gh-readme) |
| **Gemini Chat Overdrive** | Outro projeto do ecossistema conectando o Gemini web a ferramentas MCP locais | [**samucamg/gemini-chat-overdrive**](https://github.com/samucamg/gemini-chat-overdrive) |

---

## 🚀 Como Rodar e Validar Localmente

Este simulador é puramente estático (HTML, CSS e JS puros). Não exige Node.js nem build para abrir no navegador:

```bash
python -m http.server 8000
# Acesse http://localhost:8000/index.html?preset=video
```

Para validar conformidade estática (zero CDN/scripts externos) e integridade dos links internos exatamente como o CI do repositório:

```bash
python tools/check_static.py .
python tools/check_links.py .
```

<div align="center">

<sub>Projeto educativo independente de <a href="https://www.youtube.com/@SamucaTutoriais">Samuca Tutoriais</a>, sem vínculo ou patrocínio de Google, Anthropic ou OpenAI.<br/>As ilustrações de cena e a animação foram geradas via Higgsfield AI para fins didáticos.</sub>

</div>
