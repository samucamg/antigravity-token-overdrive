'use strict';

const path = require('path');
const express = require('express');
const db = require('./db');

const VALID_STATES = ['recebido', 'preparando', 'pronto', 'em_entrega', 'entregue'];
const HEARTBEAT_INTERVAL_MS = 25000;

const sseClients = new Set();
let heartbeatTimer = null;

function ensureHeartbeat() {
  if (heartbeatTimer !== null) return;
  heartbeatTimer = setInterval(() => {
    for (const res of sseClients) {
      if (res.writableEnded || res.destroyed) {
        sseClients.delete(res);
        continue;
      }
      try {
        res.write(': ping\n\n');
      } catch {
        sseClients.delete(res);
      }
    }
    if (sseClients.size === 0) {
      stopHeartbeat();
    }
  }, HEARTBEAT_INTERVAL_MS);
  if (typeof heartbeatTimer.unref === 'function') {
    heartbeatTimer.unref();
  }
}

function stopHeartbeat() {
  if (heartbeatTimer !== null) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}

function broadcastOrder(pedido) {
  const payload = `data: ${JSON.stringify(pedido)}\n\n`;
  for (const res of sseClients) {
    if (res.writableEnded || res.destroyed) {
      sseClients.delete(res);
      continue;
    }
    try {
      res.write(payload);
    } catch {
      sseClients.delete(res);
    }
  }
}

function closeSseClients() {
  stopHeartbeat();
  for (const res of sseClients) {
    try {
      if (!res.writableEnded && !res.destroyed) {
        res.end();
      }
    } catch {
      // ignore errors while closing SSE responses
    }
  }
  sseClients.clear();
}

function parsePositiveIntId(rawId) {
  if (typeof rawId !== 'string' || !/^\d+$/.test(rawId)) {
    return null;
  }
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) {
    return null;
  }
  return id;
}

function validateCreateOrderBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Payload JSON inválido.' };
  }

  const { itens, chave_toque, endereco } = body;

  if (typeof chave_toque !== 'string' || chave_toque.trim().length === 0) {
    return { error: 'Campo "chave_toque" deve ser uma string não vazia.' };
  }

  let normalizedEndereco = null;
  if (endereco !== undefined && endereco !== null) {
    if (typeof endereco !== 'string') {
      return { error: 'Campo "endereco" deve ser uma string.' };
    }
    const trimmed = endereco.trim();
    normalizedEndereco = trimmed.length > 0 ? trimmed : null;
  }

  if (!Array.isArray(itens) || itens.length === 0) {
    return { error: 'Campo "itens" deve ser um array não vazio.' };
  }

  const normalizedItems = [];
  for (let i = 0; i < itens.length; i++) {
    const item = itens[i];
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return { error: `Item na posição ${i} deve ser um objeto.` };
    }
    if (typeof item.nome !== 'string' || item.nome.trim().length === 0) {
      return { error: `Item na posição ${i} deve ter "nome" string não vazia.` };
    }
    if (!Number.isInteger(item.qtd) || item.qtd < 1) {
      return { error: `Item na posição ${i} deve ter "qtd" inteiro >= 1.` };
    }
    if (item.obs !== undefined && item.obs !== null && typeof item.obs !== 'string') {
      return { error: `Item na posição ${i} deve ter "obs" string.` };
    }
    normalizedItems.push({
      nome: item.nome.trim(),
      qtd: item.qtd,
      obs: typeof item.obs === 'string' ? item.obs : ''
    });
  }

  return {
    value: {
      itens: normalizedItems,
      chave_toque,
      endereco: normalizedEndereco
    }
  };
}

function createApp() {
  const app = express();

  app.use(express.json());

  app.use((err, req, res, next) => {
    if (err && err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'JSON inválido no corpo da requisição.' });
    }
    return next(err);
  });

  app.get('/', (req, res) => {
    res.redirect('/celular.html');
  });

  app.get('/motoboy', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'motoboy.html'));
  });

  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.post('/pedidos', (req, res) => {
    const validation = validateCreateOrderBody(req.body);
    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }

    const { pedido, created } = db.createOrder(validation.value);
    if (created) {
      broadcastOrder(pedido);
      return res.status(201).json(pedido);
    }

    return res.status(200).json(pedido);
  });

  app.get('/pedidos', (req, res) => {
    const { estado } = req.query;
    if (estado !== undefined && estado !== '') {
      if (typeof estado !== 'string' || !VALID_STATES.includes(estado)) {
        return res.status(400).json({
          error: 'Parâmetro "estado" inválido. Valores permitidos: recebido, preparando, pronto.'
        });
      }
      return res.status(200).json(db.listOrders(estado));
    }

    return res.status(200).json(db.listOrders());
  });

  app.patch('/pedidos/:id', (req, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: 'ID do pedido inválido.' });
    }

    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body) || !VALID_STATES.includes(body.estado)) {
      return res.status(400).json({
        error: 'Campo "estado" inválido. Valores permitidos: recebido, preparando, pronto.'
      });
    }

    const result = db.updateOrderState(id, body.estado);
    if (result.status === 'not_found') {
      return res.status(404).json({ error: 'Pedido não encontrado.' });
    }
    if (result.status === 'invalid_transition') {
      return res.status(409).json({
        error: `Transição inválida de "${result.current}" para "${body.estado}".`,
        current: result.current
      });
    }

    broadcastOrder(result.pedido);
    return res.status(200).json(result.pedido);
  });

  app.get('/pedidos/:id/historico', (req, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: 'ID do pedido inválido.' });
    }

    const pedido = db.getOrderById(id);
    if (!pedido) {
      return res.status(404).json({ error: 'Pedido não encontrado.' });
    }

    const historico = db.getOrderHistory(id);
    return res.status(200).json(historico);
  });

  app.get('/eventos', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    if (typeof res.flushHeaders === 'function') {
      res.flushHeaders();
    }

    res.write(': conectado\n\n');

    sseClients.add(res);
    ensureHeartbeat();

    const cleanup = () => {
      sseClients.delete(res);
      if (sseClients.size === 0) {
        stopHeartbeat();
      }
    };

    req.on('close', cleanup);
    res.on('error', cleanup);
  });

  return app;
}

module.exports = {
  createApp,
  closeSseClients
};
