# Antigravity Token Overdrive — The 6-Agent Challenge

> **My Antigravity Pro quota used to run out in 2 hours. Today I code for 5.**

![Antigravity Token Overdrive — The Burger Shop Challenge](assets/brand/hero.webp)

[Open the 6-agent challenge](index.html?preset=video&origem=gh-readme) · [Vero Hub Waitlist](https://tutoria.br5.com.br/vero-hub/lista?origem=gh-readme) · [Versão em Português (README.md)](README.md)

---

## The Author's Story

Coding with Google Antigravity's default setup used to drain my Pro account quota in under 2 hours of intense work. I was constantly dreading the 429 quota exhaustion error.

I decided to try a fundamentally different workflow: what if a swarm of six AI agents built an entire system — a complete burger shop featuring a mobile menu, an async API, SQLite persistence, live kitchen tickets, a counter queue display, and a full regression test suite with rush-hour simulation — without running out of quota?

The solution proved game-changing. Today I can code for over 5 continuous hours while keeping quota usage below 70%. More than 50 developer peers have replicated this benchmark in their own codebases with identical gains.

---

## Chef × Invisible Helper: The Core Metaphor

The breakthrough comes from a simple realization:

> **"I was paying a Michelin-star chef to peel potatoes."**

Whenever you ask the primary model (the Pro tier model, which is heavy and expensive) to scan the filesystem, read 15 files, inspect dependencies and hunt down function references, you are wasting the most valuable quota of your day on mechanical legwork.

- **The Chef (Primary Model / Pro)**: Focuses exclusively on high-leverage tasks — designing system architecture, approving critical business rules, and validating the final code diff.
- **The Invisible Helper (Lightweight Model / flash-lite)**: Handles all routine labor at near-zero cost — finding files with ripgrep, reading slices, running local test suites in the terminal, and filtering results before pinging the Chef.

---

## The 6 Burger Shop Agents

In the video challenge, the burger shop is built by six coordinated agents:

1. **Waiter**: Implements the mobile ordering menu (`public/celular.html` + `public/celular.js`), computing combos and options.
2. **Cashier**: Builds the async REST orders API (`src/api.js` + `src/server.js`) with discounts and coupon validation.
3. **Archivist**: Sets up and isolates the SQLite database and order history (`src/db.js` + `db/schema.sql`).
4. **Grill Cook**: Develops the live kitchen display (`public/cozinha.html` + `public/cozinha.js`) tracking stages (grill, assembly, ready).
5. **Announcer**: Powers the counter TV display (`public/balcao.html` + `public/balcao.js`) with ticket history and sound chimes.
6. **Inspector**: Executes the validation suite (`tests/e2e.test.js` + `npm run rush`), verifying idempotency (no duplicate orders) and stress-testing a 20-order rush hour.

---

## The 5 Simulator Labs

This repository provides an interactive, 100% self-contained static lab that requires no dependencies or build steps:

1. **01 Race (Interactive Replay)**: Compare Route A (primary model reads all files) against Route B (invisible helper triage + surgical Chef decision). Toggle "429 Storm" to see how each workflow behaves under extreme quota pressure.
2. **02 Planner (Quota Calculator)**: Estimate daily call budgets and task volume per worker. Use the **My Setup** button to generate shareable permalinks for your custom team parameters, keeping your configuration separate from Samuel's reference numbers.
3. **03 Subagents (The 6 Pieces Matrix)**: Configure who reads, implements, and reviews each of the 6 project deliverables. Instantly copy or download clean rule files for Antigravity, Claude Code, and Codex.
4. **04 429 Challenge (Turn-based Game)**: Navigate an 8-hour shift with 6 quota units. Complete burger deliverables by balancing Chef decisions with helper triages, and export a downloadable PNG badge celebrating your survival.
5. **05 Auditor (Local Static Analysis)**: Paste configuration files (`[GEMINI.md]` and `[mcp_config.json]`) to audit rules count, token estimates, and secret leak patterns — evaluated 100% locally in your browser memory without any network calls.

---

## Ready-to-Use Rule Templates

Explore clean configuration templates in the [templates/](templates/) folder:

- [`templates/GEMINI.md`](templates/GEMINI.md): Golden rules for Antigravity agents (Chef on top, helper for searches).
- [`templates/CLAUDE.md`](templates/CLAUDE.md): Tiering instructions for Claude Code (`vero-rapido` vs `vero-profundo`).
- [`templates/.geminiignore`](templates/.geminiignore): Strict ignore rules preventing caches, databases, and logs from bloating context.
- [`templates/mcp_config.clean.example.json`](templates/mcp_config.clean.example.json): Minimal, scoped MCP configuration example.

---

## Running Locally

This project is pure static HTML, CSS, and vanilla JavaScript. No Node.js, npm, or bundlers required.

Start any local web server in the project root:

```bash
# With Python 3
python -m http.server 8000

# Or open index.html directly in any modern browser
```

Open in your browser:
- [http://localhost:8000](http://localhost:8000)
- [http://localhost:8000/index.html?preset=video&origem=gh-readme](http://localhost:8000/index.html?preset=video&origem=gh-readme) (directly opens the 6-agent challenge)

Tested and compatible with **Antigravity**, **Claude Code**, and **Codex**.

---

## Static Validation & Code Quality

To verify security compliance and link integrity without external network requests:

```bash
# Verify static compliance (no external http/https assets)
python tools/check_static.py .

# Verify all internal and relative links
python tools/check_links.py .
```
