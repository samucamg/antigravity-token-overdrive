const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { initDb, closeDb } = require('../src/db');
const { createApp, closeSseClients } = require('../src/api');

describe('Fluxo de Entrega e Tela do Motoboy (E2E)', () => {
  let tempDir;
  let tempDbPath;
  let server;
  let baseUrl;
  let sseAbort;
  let sseTask;
  const sseEvents = [];
  const sseWaiters = [];

  function notifySseWaiters(eventData) {
    for (let i = sseWaiters.length - 1; i >= 0; i -= 1) {
      const waiter = sseWaiters[i];
      if (waiter.predicate(eventData)) {
        clearTimeout(waiter.timer);
        sseWaiters.splice(i, 1);
        waiter.resolve(eventData);
      }
    }
  }

  function waitForSseEvent(predicate, timeoutMs = 4000) {
    const existing = sseEvents.find(predicate);
    if (existing) {
      return Promise.resolve(existing);
    }
    return new Promise((resolve, reject) => {
      const waiter = {
        predicate,
        resolve,
        timer: setTimeout(() => {
          const idx = sseWaiters.indexOf(waiter);
          if (idx !== -1) sseWaiters.splice(idx, 1);
          reject(new Error(`Timeout aguardando evento SSE (${timeoutMs}ms)`));
        }, timeoutMs),
      };
      sseWaiters.push(waiter);
    });
  }

  async function startSseListener() {
    sseAbort = new AbortController();
    const res = await fetch(`${baseUrl}/eventos`, {
      headers: { Accept: 'text/event-stream' },
      signal: sseAbort.signal,
    });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /text\/event-stream/);

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    sseTask = (async () => {
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const chunks = buffer.split(/\r?\n\r?\n/);
          buffer = chunks.pop() || '';
          for (const chunk of chunks) {
            for (const line of chunk.split(/\r?\n/)) {
              if (!line.startsWith('data:')) continue;
              const raw = line.slice(5).trim();
              if (!raw) continue;
              const parsed = JSON.parse(raw);
              sseEvents.push(parsed);
              notifySseWaiters(parsed);
            }
          }
        }
      } catch (err) {
        if (!sseAbort.signal.aborted && err?.name !== 'AbortError') {
          throw err;
        }
      } finally {
        await reader.cancel().catch(() => {});
      }
    })();
  }

  async function requestJson(urlPath, options = {}) {
    const res = await fetch(`${baseUrl}${urlPath}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
    const text = await res.text();
    const body = text ? JSON.parse(text) : null;
    return { status: res.status, body };
  }

  before(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hamburgueria-entrega-'));
    tempDbPath = path.join(tempDir, 'test-entrega.sqlite');
    initDb(tempDbPath);

    const app = createApp();
    server = await new Promise((resolve) => {
      const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
    });
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;

    await startSseListener();
  });

  after(async () => {
    for (const waiter of sseWaiters.splice(0)) {
      clearTimeout(waiter.timer);
    }
    if (sseAbort) {
      sseAbort.abort();
    }
    closeSseClients();
    if (sseTask) {
      await sseTask.catch(() => {});
    }
    if (server) {
      server.closeAllConnections?.();
      await new Promise((resolve) => server.close(resolve));
    }
    closeDb();
    if (tempDir) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('Teste 1: POST /pedidos com endereco e chave_toque cria pedido (201) e garante idempotência (200)', async () => {
    const payload = {
      itens: [{ nome: 'X-Bacon Duplo', qtd: 2, obs: 'Sem cebola' }],
      chave_toque: 'entrega-idem-001',
      endereco: 'Rua das Flores, 123 - Centro',
    };

    const first = await requestJson('/pedidos', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    assert.equal(first.status, 201);
    assert.ok(first.body.id);
    assert.equal(first.body.estado, 'recebido');
    assert.equal(first.body.endereco, 'Rua das Flores, 123 - Centro');
    assert.equal(first.body.chave_toque, 'entrega-idem-001');

    const second = await requestJson('/pedidos', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    assert.equal(second.status, 200);
    assert.equal(second.body.id, first.body.id);
    assert.equal(second.body.endereco, 'Rua das Flores, 123 - Centro');
    assert.equal(second.body.estado, 'recebido');
  });

  it('Teste 2: Fluxo completo de entrega recebido -> preparando -> pronto -> em_entrega -> entregue via PATCH e SSE', async () => {
    const created = await requestJson('/pedidos', {
      method: 'POST',
      body: JSON.stringify({
        itens: [{ nome: 'Combo Smash', qtd: 1, obs: '' }],
        chave_toque: 'entrega-fluxo-002',
        endereco: 'Av. Paulista, 1000 - Apto 42',
      }),
    });
    assert.equal(created.status, 201);
    const orderId = created.body.id;

    const states = ['preparando', 'pronto', 'em_entrega', 'entregue'];
    for (const nextState of states) {
      const updated = await requestJson(`/pedidos/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify({ estado: nextState }),
      });
      assert.equal(updated.status, 200);
      assert.equal(updated.body.id, orderId);
      assert.equal(updated.body.estado, nextState);
      assert.equal(updated.body.endereco, 'Av. Paulista, 1000 - Apto 42');
    }

    for (const expectedState of ['pronto', 'em_entrega', 'entregue']) {
      const evt = await waitForSseEvent(
        (ev) => ev.id === orderId && ev.estado === expectedState
      );
      assert.equal(evt.endereco, 'Av. Paulista, 1000 - Apto 42');
    }
  });

  it('Teste 3: Fluxo de retirada (sem endereco) passa por recebido -> preparando -> pronto com endereco null', async () => {
    const created = await requestJson('/pedidos', {
      method: 'POST',
      body: JSON.stringify({
        itens: [{ nome: 'X-Salada', qtd: 1, obs: 'Ao ponto' }],
        chave_toque: 'retirada-fluxo-003',
      }),
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.estado, 'recebido');
    assert.equal(created.body.endereco, null);

    const orderId = created.body.id;
    for (const nextState of ['preparando', 'pronto']) {
      const updated = await requestJson(`/pedidos/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify({ estado: nextState }),
      });
      assert.equal(updated.status, 200);
      assert.equal(updated.body.estado, nextState);
      assert.equal(updated.body.endereco, null);
    }

    const prontoEvent = await waitForSseEvent(
      (ev) => ev.id === orderId && ev.estado === 'pronto'
    );
    assert.equal(prontoEvent.endereco, null);
  });

  it('Teste 4: Tela do motoboy (/motoboy, /motoboy.html, /motoboy.js) e listagem GET /pedidos com endereco', async () => {
    const [routeRes, htmlRes, jsRes] = await Promise.all([
      fetch(`${baseUrl}/motoboy`),
      fetch(`${baseUrl}/motoboy.html`),
      fetch(`${baseUrl}/motoboy.js`),
    ]);

    assert.equal(routeRes.status, 200);
    assert.equal(htmlRes.status, 200);
    assert.equal(jsRes.status, 200);

    const routeHtml = await routeRes.text();
    const htmlText = await htmlRes.text();
    const jsText = await jsRes.text();
    const combined = `${routeHtml}\n${htmlText}\n${jsText}`;

    assert.match(combined, /Saiu para entrega/);
    assert.match(combined, /Entregue/);
    assert.match(combined, /\/eventos/);

    const listRes = await requestJson('/pedidos');
    assert.equal(listRes.status, 200);
    assert.ok(Array.isArray(listRes.body));

    const deliveryOrders = listRes.body.filter((p) => Boolean(p.endereco));
    assert.ok(deliveryOrders.length >= 2);
    assert.ok(
      deliveryOrders.some((p) => p.endereco === 'Rua das Flores, 123 - Centro')
    );
    assert.ok(
      deliveryOrders.some((p) => p.endereco === 'Av. Paulista, 1000 - Apto 42')
    );
  });
});
