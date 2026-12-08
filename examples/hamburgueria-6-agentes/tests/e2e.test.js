'use strict';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { initDb, closeDb } = require('../src/db');
const { createApp, closeSseClients } = require('../src/api');

describe('Hamburgueria E2E', () => {
  const port = Number(process.env.PORT) || 4317;
  const baseUrl = `http://127.0.0.1:${port}`;

  let tempDir;
  let tempDbPath;
  let server;
  let sseAbort;
  let sseReader;
  let ssePumpPromise;

  const sseEvents = [];
  const sseWaiters = [];
  let sseConnected = false;
  let resolveConnected;
  const connectedPromise = new Promise((resolve) => {
    resolveConnected = resolve;
  });

  function notifyWaiters(event) {
    for (let i = sseWaiters.length - 1; i >= 0; i--) {
      const waiter = sseWaiters[i];
      if (waiter.predicate(event)) {
        clearTimeout(waiter.timer);
        sseWaiters.splice(i, 1);
        waiter.resolve(event);
      }
    }
  }

  function waitForSseEvent(predicate, timeoutMs = 5000) {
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
          reject(new Error(`Timeout (${timeoutMs}ms) aguardando evento SSE correspondente`));
        }, timeoutMs)
      };
      sseWaiters.push(waiter);
    });
  }

  async function pumpSseStream(reader) {
    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const frames = buffer.split(/\r?\n\r?\n/);
        buffer = frames.pop() || '';

        for (const frame of frames) {
          const lines = frame.split(/\r?\n/);
          for (const line of lines) {
            if (line.startsWith(': conectado') && !sseConnected) {
              sseConnected = true;
              resolveConnected();
            } else if (line.startsWith('data:')) {
              const jsonText = line.slice(5).trim();
              if (!jsonText) continue;
              const parsed = JSON.parse(jsonText);
              sseEvents.push(parsed);
              notifyWaiters(parsed);
            }
          }
        }
      }
    } catch (err) {
      if (err && err.name !== 'AbortError') {
        throw err;
      }
    }
  }

  before(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hamburgueria-e2e-'));
    tempDbPath = path.join(tempDir, 'hamburgueria-test.sqlite');

    await initDb(tempDbPath);
    const app = createApp();

    await new Promise((resolve) => {
      server = app.listen(port, '127.0.0.1', resolve);
    });

    sseAbort = new AbortController();
    const sseRes = await fetch(`${baseUrl}/eventos`, {
      signal: sseAbort.signal,
      headers: { Accept: 'text/event-stream' }
    });
    assert.equal(sseRes.status, 200);
    assert.match(sseRes.headers.get('content-type') || '', /text\/event-stream/);

    sseReader = sseRes.body.getReader();
    ssePumpPromise = pumpSseStream(sseReader).catch(() => {});

    await Promise.race([
      connectedPromise,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Timeout aguardando : conectado do stream SSE')), 3000)
      )
    ]);
  });

  after(async () => {
    for (const waiter of sseWaiters.splice(0)) {
      clearTimeout(waiter.timer);
    }

    if (sseAbort) {
      sseAbort.abort();
    }
    if (sseReader) {
      await sseReader.cancel().catch(() => {});
    }

    closeSseClients();

    if (ssePumpPromise) {
      await ssePumpPromise.catch(() => {});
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

  it('a) cria pedido com observacao "sem cebola", transmite via SSE e aparece na fila da cozinha', async () => {
    const chave = `e2e-obs-${Date.now()}`;
    const res = await fetch(`${baseUrl}/pedidos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        itens: [{ nome: 'X-Bacon Artesanal', qtd: 1, obs: 'sem cebola' }],
        chave_toque: chave
      })
    });

    assert.equal(res.status, 201);
    const pedido = await res.json();
    assert.equal(typeof pedido.id, 'number');
    assert.equal(pedido.estado, 'recebido');
    assert.equal(pedido.itens[0].obs, 'sem cebola');

    const sseEvent = await waitForSseEvent(
      (ev) => ev.id === pedido.id && ev.estado === 'recebido'
    );
    assert.equal(sseEvent.itens[0].obs, 'sem cebola');

    const cozinhaRes = await fetch(`${baseUrl}/pedidos?estado=recebido`);
    assert.equal(cozinhaRes.status, 200);
    const recebidos = await cozinhaRes.json();
    const encontrado = recebidos.find((p) => p.id === pedido.id);
    assert.ok(encontrado, 'Pedido deve aparecer em GET /pedidos?estado=recebido');
    assert.equal(encontrado.itens[0].obs, 'sem cebola');
  });

  it('b) garante idempotencia com chave_toque repetida (201 depois 200 com mesmo id)', async () => {
    const chave = `e2e-idem-${Date.now()}`;
    const payload = {
      itens: [{ nome: 'Duplo Smash Cheddar', qtd: 2, obs: 'ponto bem passado' }],
      chave_toque: chave
    };

    const res1 = await fetch(`${baseUrl}/pedidos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    assert.equal(res1.status, 201);
    const pedido1 = await res1.json();

    const res2 = await fetch(`${baseUrl}/pedidos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    assert.equal(res2.status, 200);
    const pedido2 = await res2.json();

    assert.equal(pedido2.id, pedido1.id);

    const listRes = await fetch(`${baseUrl}/pedidos`);
    assert.equal(listRes.status, 200);
    const todos = await listRes.json();
    const comChave = todos.filter((p) => p.chave_toque === chave);
    assert.equal(comChave.length, 1);
    assert.equal(comChave[0].id, pedido1.id);
  });

  it('c & d) valida maquina de estados estrita, SSE em tempo real, balcao e historico completo', async () => {
    const chave = `e2e-fsm-${Date.now()}`;
    const createRes = await fetch(`${baseUrl}/pedidos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        itens: [{ nome: 'Frango Crispy', qtd: 1, obs: '' }],
        chave_toque: chave
      })
    });
    assert.equal(createRes.status, 201);
    const pedido = await createRes.json();

    // Pular recebido -> pronto deve retornar 409
    const skipRes = await fetch(`${baseUrl}/pedidos/${pedido.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado: 'pronto' })
    });
    assert.equal(skipRes.status, 409);

    // recebido -> preparando retorna 200 e chega no SSE
    const prepRes = await fetch(`${baseUrl}/pedidos/${pedido.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado: 'preparando' })
    });
    assert.equal(prepRes.status, 200);
    const prepPedido = await prepRes.json();
    assert.equal(prepPedido.estado, 'preparando');

    const ssePrep = await waitForSseEvent(
      (ev) => ev.id === pedido.id && ev.estado === 'preparando'
    );
    assert.equal(ssePrep.estado, 'preparando');

    // preparando -> pronto retorna 200, chega no SSE e aparece no balcao
    const prontoRes = await fetch(`${baseUrl}/pedidos/${pedido.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado: 'pronto' })
    });
    assert.equal(prontoRes.status, 200);
    const prontoPedido = await prontoRes.json();
    assert.equal(prontoPedido.estado, 'pronto');

    const ssePronto = await waitForSseEvent(
      (ev) => ev.id === pedido.id && ev.estado === 'pronto'
    );
    assert.equal(ssePronto.estado, 'pronto');

    const balcaoRes = await fetch(`${baseUrl}/pedidos?estado=pronto`);
    assert.equal(balcaoRes.status, 200);
    const prontos = await balcaoRes.json();
    assert.ok(
      prontos.some((p) => p.id === pedido.id && p.estado === 'pronto'),
      'Pedido deve aparecer em GET /pedidos?estado=pronto'
    );

    // Retroceder pronto -> preparando deve retornar 409
    const backRes = await fetch(`${baseUrl}/pedidos/${pedido.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado: 'preparando' })
    });
    assert.equal(backRes.status, 409);

    // Historico registra recebido, preparando e pronto
    const histRes = await fetch(`${baseUrl}/pedidos/${pedido.id}/historico`);
    assert.equal(histRes.status, 200);
    const historico = await histRes.json();
    assert.equal(historico.length, 3);
    assert.deepEqual(
      historico.map((h) => h.estado_novo),
      ['recebido', 'preparando', 'pronto']
    );
    assert.equal(historico[0].estado_anterior, null);
    assert.equal(historico[1].estado_anterior, 'recebido');
    assert.equal(historico[2].estado_anterior, 'preparando');
  });

  it('f) cliente apressado toca tres vezes em menos de 300 ms e a cozinha recebe um unico pedido', async () => {
    const chave = `e2e-apressado-${Date.now()}`;
    const payload = JSON.stringify({
      itens: [{ nome: 'X-Salada', qtd: 1, obs: 'sem tomate' }],
      chave_toque: chave
    });

    // Tres toques disparados em 0, 90 e 180 ms, sem esperar as respostas
    const inicio = Date.now();
    const disparos = [];
    const toques = [0, 90, 180].map(
      (atraso) =>
        new Promise((resolve) => setTimeout(resolve, atraso)).then(() => {
          disparos.push(Date.now() - inicio);
          return fetch(`${baseUrl}/pedidos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload
          });
        })
    );
    const respostas = await Promise.all(toques);
    assert.ok(Math.max(...disparos) < 300, `Toques devem ocorrer em menos de 300 ms (${disparos.join(', ')})`);

    const statuses = respostas.map((r) => r.status).sort();
    assert.deepEqual(statuses, [200, 200, 201]);
    const pedidos = await Promise.all(respostas.map((r) => r.json()));
    const ids = new Set(pedidos.map((p) => p.id));
    assert.equal(ids.size, 1, 'Os tres toques devem devolver o mesmo pedido');
    const [id] = ids;

    // Cozinha recebe um unico evento SSE para essa chave
    await waitForSseEvent((ev) => ev.id === id && ev.estado === 'recebido');
    await new Promise((resolve) => setTimeout(resolve, 200));
    const eventosDaChave = sseEvents.filter((ev) => ev.chave_toque === chave || ev.id === id);
    assert.equal(eventosDaChave.length, 1, 'A cozinha deve receber um unico evento SSE');

    // E a fila da cozinha mostra um unico pedido
    const cozinhaRes = await fetch(`${baseUrl}/pedidos?estado=recebido`);
    assert.equal(cozinhaRes.status, 200);
    const recebidos = await cozinhaRes.json();
    assert.equal(recebidos.filter((p) => p.chave_toque === chave).length, 1);
  });

  it('e) responde 200 nas paginas /celular.html, /cozinha.html e /balcao.html', async () => {
    for (const page of ['/celular.html', '/cozinha.html', '/balcao.html']) {
      const res = await fetch(`${baseUrl}${page}`);
      assert.equal(res.status, 200, `${page} deve responder 200`);
      const html = await res.text();
      assert.ok(html.length > 0, `${page} nao deve estar vazio`);
    }
  });
});
