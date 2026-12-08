<div align="center">

<a href="https://samucamg.github.io/antigravity-token-overdrive/?preset=video&origem=gh-readme">
  <img src="assets/brand/hero.webp" alt="Antigravity Token Overdrive — Head Chef 3 x 22 Helper, Pro quota remaining at 73%" width="100%"/>
</a>

# ⚡ Antigravity Token Overdrive

### **My Pro quota couldn’t last 2 hours. Today I code for 5 hours and still keep 73% left.**

<p align="center">
  <a href="https://samucamg.github.io/antigravity-token-overdrive/?preset=video&origem=gh-readme"><img src="https://img.shields.io/badge/Live_Simulator-GitHub_Pages-8CEABB?style=for-the-badge&logo=googlechrome&logoColor=0B1021" alt="Open live simulator"></a>
  <a href="#-real-video-scoreboard-91--85--73"><img src="https://img.shields.io/badge/Quota_Remaining-91%25_%E2%86%92_73%25-22C55E?style=for-the-badge" alt="Quota Score 91% to 73%"></a>
  <a href="#-the-burger-shop-challenge-2-rounds"><img src="https://img.shields.io/badge/Challenge-Chef_3_%C3%97_22_Helper-68E8F4?style=for-the-badge" alt="Chef 3 vs 22 Helper"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-BAC0FF?style=for-the-badge" alt="MIT License"></a>
</p>

<p align="center">
  <a href="README.md">🇧🇷 Português (Brasil)</a> · 🇺🇸 <strong>English</strong>
</p>

<p align="center">
  <a href="#-real-video-scoreboard-91--85--73">Real Scoreboard (91% → 73%)</a> ·
  <a href="#-chef--invisible-helper-how-it-works">Architecture</a> ·
  <a href="#-the-6-interactive-labs">6 Labs</a> ·
  <a href="#-ready-to-use-rule-templates">Templates</a> ·
  <a href="#-video-ecosystem--featured-repositories">Ecosystem</a>
</p>

[**🕹️ Launch Interactive Simulator (GitHub Pages)**](https://samucamg.github.io/antigravity-token-overdrive/?preset=video&origem=gh-readme) · [**🍔 Inspect Real Burger Shop App**](examples/hamburgueria-6-agentes/README.md) · [**🧲 Vero Hub Waitlist**](https://tutoria.br5.com.br/vero-hub/lista?origem=gh-readme)

</div>

---

> [!IMPORTANT]
> **This interactive lab, rule templates (`GEMINI.md`, `CLAUDE.md`, `.geminiignore`), and the full burger shop app are 100% free and open source (MIT).**
> They demonstrate how to separate mechanical file labor from architectural judgment — compatible with **Google Antigravity**, **Claude Code**, and **OpenAI Codex**.

---

## 📊 Real Video Scoreboard (91% → 85% → 73%)

Previously, running `/swarm` with the default primary agent burned my Pro account into `HTTP 429` limits in under **2 hours**. Today I code for **5 continuous hours** with quota to spare. Across two real live-recorded rounds inside the same 5-hour window:

| Video Stage | What Was Built | Agents & Calls | 5h Window Spend | Verified Result |
| :--- | :--- | :--- | :---: | :--- |
| **Session Start** | Clean environment + `CONTRATO_PEDIDO.md` | Ready Pro account | **91%** remaining | Baseline reference |
| **Round 1 · Burger Shop** | 6 `/swarm` agents: Waiter, Cashier, Archivist, Grill Cook, Announcer, Inspector | **Chef 3 × 22 Helper** (`flash-lite` hidden model) · **22 rush orders** | **-6 pts** (to **85%**) | 6/6 deliverables · 0 duplicates |
| **Round 2 · Courier Rematch** | Home delivery flow (`em_entrega → entregue` to *Rua dos Craques*) | Coordinator over-scaled **28 reserves up to Taffarel** | **-11 pts** (ended **73%**) | `8/8` delivery tests + funny `"pick up now"` bug |
| **Signings & AI VAR** | `< 300ms` 3-tap test + security scan + 2nd opinion | **Claude Code** (`9/9`) + **Codex** (`0` holes) + **DeepSeek VAR** (`Chat Bridge`) | Zero IDE quota on VAR | VAR missed *"key per click"*; `chave_toque` won |

> [!TIP]
> **The Golden Lesson from Round 2:** spawning **28 reserve subagents** spent nearly twice as much quota as Round 1 (11 pts vs 6 pts) because the coordinator spent tokens briefing every single reserve.
> **Use reserves for big mechanical work or decoupled modules — never for every single comma.**

---

## 🍔 Chef × Invisible Helper: How It Works

```mermaid
flowchart LR
    Contract["CONTRATO_PEDIDO.md<br/>States + chave_toque"] --> Coach["Coordinator / Chef (#10)<br/>Pele &amp; Tostao · 3 decisions"]
    Coach -->|"Reads, grep & tests (22x)"| Helper["Hidden Helper (Cafu)<br/>flash-lite / vero-rapido"]
    Coach -->|"Parallel tracks"| Swarm["Waiter · Cashier · Archivist<br/>Grill · Announcer · Inspector · Courier"]
    Swarm -->|"HTTP 429? Swap bench"| Clubs["Clubs &amp; Bench (Vero Hub)<br/>DeepSeek · Groq · OpenRouter · AI Studio · OmniRoute"]
    Swarm -->|"Controversial play (< 300ms)"| VAR["AI VAR (Chat Bridge)<br/>DeepSeek Web · Claude Code 9/9 · Codex 0 holes"]
```

---

## 🖼️ Visual Gallery & Video Simulations

<table>
  <tr>
    <td width="50%"><img src="assets/brand/arquitetura-6-agentes.webp" alt="Diagram of the 6 burger shop stations connected via SSE under a 22-order rush" width="100%"/></td>
    <td width="50%"><img src="assets/brand/selecao-escalacao.webp" alt="Tactical Vero Hub AI squad formation with #10 striker, fast wingback Cafu, and 429 reserve bench" width="100%"/></td>
  </tr>
  <tr>
    <td align="center"><b>1. The 6-Agent Burger Shop (SSE + SQLite)</b><br/><sub>Waiter, Cashier, Archivist, Grill Cook, Announcer, and Inspector surviving 22 rush orders.</sub></td>
    <td align="center"><b>2. Tactical Lineup on Vero Hub</b><br/><sub>Pele &amp; Tostao decide; Cafu runs non-stop; Rai, Gabigol &amp; Falcao swap in on HTTP 429.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/brand/revanche-motoboy-var.webp" alt="Split-screen of delivery courier with 28 reserve robots and AI VAR referee checking idempotency UUID" width="100%"/></td>
    <td width="50%"><img src="assets/sims/rush-quota-sim.gif" alt="Telemetry animation showing 22 rush orders while Pro quota bar finishes green at 73%" width="100%"/></td>
  </tr>
  <tr>
    <td align="center"><b>3. The Rematch (28 Reserves) &amp; AI VAR</b><br/><sub>Motorcycle courier + DeepSeek via Chat Bridge auditing <code>chave_toque</code>.</sub></td>
    <td align="center"><b>4. Rush Telemetry: 91% → 73% Left</b><br/><sub>Animated telemetry visual generated via Higgsfield depicting 5h quota preservation.</sub></td>
  </tr>
</table>

### Animated Architecture Diagrams (Local Simulator)

<table>
  <tr>
    <td width="50%"><img src="assets/sims/roteamento.svg" alt="Real Scoreboard: Chef 3 x 22 Hidden Helper" width="100%"/></td>
    <td width="50%"><img src="assets/sims/paralelismo.svg" alt="6-Agent Swarm + Courier Rematch" width="100%"/></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/sims/contexto-isolado.svg" alt="Isolated Context + 28 Reserves Lesson" width="100%"/></td>
    <td width="50%"><img src="assets/sims/segunda-opiniao.svg" alt="The AI VAR: chave_toque vs key per click" width="100%"/></td>
  </tr>
</table>

---

## 🧪 The 6 Interactive Labs

This repository ships a self-contained static web lab (zero external runtime dependencies, strict CSP, works offline via `index.html`):

| Lab | Name | What You Can Test |
| :--- | :--- | :--- |
| **01** | [**Race · Chef × Helper**](https://samucamg.github.io/antigravity-token-overdrive/#corrida) | Side-by-side animated replay across all 6 deliverables + **429 Storm** toggle. |
| **02** | [**Planner & My Setup**](https://samucamg.github.io/antigravity-token-overdrive/#planner) | Daily call budget calculator with shareable **My Setup** permalinks. |
| **03** | [**The 6 Pieces Matrix**](https://samucamg.github.io/antigravity-token-overdrive/#subagentes) | Pick who reads, implements, and reviews each component and export `GEMINI.md` / `CLAUDE.md`. |
| **04** | [**429 Challenge**](https://samucamg.github.io/antigravity-token-overdrive/#desafio) | Survive an 8h shift with 6 quota units and download your completion PNG badge. |
| **05** | [**Local Auditor**](https://samucamg.github.io/antigravity-token-overdrive/#auditor) | In-memory rule count, token estimator, and preventive secret scanner. |
| **06** | [**Squad, Rematch & AI VAR**](https://samucamg.github.io/antigravity-token-overdrive/#escalacao) | Compare Round 1 (`-6 pts`), Round 2 (`28 reserves`, `-11 pts`), Clubs/Providers, and **Claude Code’s `< 300ms` 3-tap VAR simulation**. |

---

## 📂 Real Burger Shop Codebase (`examples/hamburgueria-6-agentes/`)

The full Node.js + Express + SQLite + SSE application built across both video rounds is included in [`examples/hamburgueria-6-agentes/`](examples/hamburgueria-6-agentes/README.md):

- **Single Source of Truth**: [`CONTRATO_PEDIDO.md`](examples/hamburgueria-6-agentes/CONTRATO_PEDIDO.md) (`recebido → preparando → pronto → em_entrega → entregue`, `UNIQUE(chave_toque)`).
- **Backend & Live Frontends**: `src/server.js`, `src/api.js`, `src/db.js`, `public/celular.html`, `public/cozinha.html`, `public/balcao.html`, `public/motoboy.html`.
- **9 End-to-End Tests**: `tests/e2e.test.js` (5 tests including the `< 300ms` triple-tap test) + `tests/entrega.test.js` (4 delivery tests).

---

## 📋 Ready-to-Use Rule Templates

Inside [`templates/`](templates/):

- [`templates/GEMINI.md`](templates/GEMINI.md) — Chef × Hidden Helper rules, Round 2 reserve sizing rule, and mandatory `Player -> Model` logging.
- [`templates/CLAUDE.md`](templates/CLAUDE.md) — `Haiku / vero-rapido` vs `Opus / vero-profundo` routing, `npm test` (9/9) and `npm run rush`.
- [`templates/.geminiignore`](templates/.geminiignore) — Keeps `node_modules/`, `.sqlite` DBs, and logs out of context.
- [`templates/GEMINI_RULES_ECONOMIA.md`](templates/GEMINI_RULES_ECONOMIA.md) — Compact token-saving checklist.
- [`templates/mcp_config.clean.example.json`](templates/mcp_config.clean.example.json) — Clean minimal `mcp_config.json` sample.

---

## 📦 Video Ecosystem & Featured Repositories

| Project | Role in Video / Ecosystem | Link |
| :--- | :--- | :--- |
| **Antigravity Token Overdrive** | Interactive "Build your Squad" lab, templates & burger shop app (this repo) | [**Live GitHub Pages**](https://samucamg.github.io/antigravity-token-overdrive/?preset=video&origem=gh-readme) |
| **Chat Bridge Overdrive** | Local MCP bridge used to query the **AI VAR (DeepSeek web)** + 8 chats using zero IDE quota | [**samucamg/chat-bridge-overdrive**](https://github.com/samucamg/chat-bridge-overdrive) |
| **OmniRoute** | Open-source (MIT) AI aggregator featured in the lineup with hundreds of providers | [**diegosouzapw/OmniRoute**](https://github.com/diegosouzapw/OmniRoute) |
| **Vero Hub** | Automated multi-account pool switching at 85% with encrypted local keys | [**samucamg/Vero-Hub**](https://github.com/samucamg/Vero-Hub) · [**Join Waitlist**](https://tutoria.br5.com.br/vero-hub/lista?origem=gh-readme) |
| **Gemini Chat Overdrive** | Companion Overdrive MCP bridge connecting Google Gemini web to local tools | [**samucamg/gemini-chat-overdrive**](https://github.com/samucamg/gemini-chat-overdrive) |

---

## 🚀 Running & Validating Locally

Pure static HTML, CSS, and vanilla JS — no build step required:

```bash
python -m http.server 8000
# Open http://localhost:8000/index.html?preset=video
```

Run the repository’s static security & link integrity checks locally:

```bash
python tools/check_static.py .
python tools/check_links.py .
```

<div align="center">

<sub>Independent educational project by <a href="https://www.youtube.com/@SamucaTutoriais">Samuca Tutoriais</a>, not affiliated with or sponsored by Google, Anthropic, or OpenAI.<br/>Scene illustrations and telemetry animation generated via Higgsfield AI for educational demonstration.</sub>

</div>
