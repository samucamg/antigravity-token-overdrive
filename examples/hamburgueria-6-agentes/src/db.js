'use strict';

const fs = require('fs');
const path = require('path');

const SCHEMA_PATH = path.join(__dirname, '..', 'db', 'schema.sql');
const DEFAULT_DB_PATH = path.join(__dirname, '..', 'db', 'hamburgueria.sqlite');

const VALID_TRANSITIONS = {
  recebido: 'preparando',
  preparando: 'pronto',
  pronto: 'em_entrega',
  em_entrega: 'entregue',
};

let db = null;

function openSqliteConnection(resolvedPath) {
  try {
    const BetterSqlite3 = require('better-sqlite3');
    return new BetterSqlite3(resolvedPath);
  } catch (_err) {
    const { DatabaseSync } = require('node:sqlite');
    return new DatabaseSync(resolvedPath);
  }
}

function getDb() {
  if (!db) {
    throw new Error('Banco de dados nao inicializado. Chame initDb() primeiro.');
  }
  return db;
}

function runInTransaction(fn) {
  const conn = getDb();
  conn.exec('BEGIN IMMEDIATE');
  try {
    const result = fn(conn);
    conn.exec('COMMIT');
    return result;
  } catch (err) {
    try {
      conn.exec('ROLLBACK');
    } catch (_rollbackErr) {
      // Ignora erro de rollback se a transacao ja foi encerrada
    }
    throw err;
  }
}

function normalizeEndereco(endereco) {
  if (typeof endereco !== 'string') {
    return null;
  }
  const trimmed = endereco.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function rowToPedido(row) {
  return {
    id: Number(row.id),
    itens: JSON.parse(row.itens_json),
    estado: row.estado,
    criado_em: row.criado_em,
    chave_toque: row.chave_toque,
    endereco: row.endereco ?? null,
  };
}

function normalizeItens(itens) {
  return itens.map((item) => ({
    nome: String(item.nome),
    qtd: Number(item.qtd),
    obs: typeof item.obs === 'string' ? item.obs : '',
  }));
}

function initDb(dbPath) {
  if (db) {
    closeDb();
  }

  const resolvedPath = dbPath || process.env.DB_PATH || DEFAULT_DB_PATH;
  if (resolvedPath !== ':memory:') {
    fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
  }

  const conn = openSqliteConnection(resolvedPath);
  conn.exec('PRAGMA journal_mode = WAL;');
  conn.exec('PRAGMA foreign_keys = ON;');
  conn.exec('PRAGMA busy_timeout = 5000;');

  const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
  conn.exec(schemaSql);
  migrateSchemaIfNeeded(conn);

  db = conn;
  return db;
}

function migrateSchemaIfNeeded(conn) {
  const columns = conn.prepare('PRAGMA table_info(pedidos)').all();
  const hasEndereco = columns.some((col) => col.name === 'endereco');

  const pedidosTable = conn
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'pedidos'")
    .get();
  const historicoTable = conn
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'historico_estados'")
    .get();

  const hasDeliveryCheck =
    pedidosTable &&
    typeof pedidosTable.sql === 'string' &&
    pedidosTable.sql.includes('em_entrega') &&
    historicoTable &&
    typeof historicoTable.sql === 'string' &&
    historicoTable.sql.includes('em_entrega');

  if (hasEndereco && hasDeliveryCheck) {
    return;
  }

  conn.exec('PRAGMA foreign_keys = OFF;');
  try {
    conn.exec('BEGIN IMMEDIATE;');
    conn.exec(`
      CREATE TABLE pedidos_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        itens_json TEXT NOT NULL,
        estado TEXT NOT NULL DEFAULT 'recebido' CHECK(estado IN ('recebido', 'preparando', 'pronto', 'em_entrega', 'entregue')),
        criado_em TEXT NOT NULL,
        chave_toque TEXT NOT NULL UNIQUE,
        endereco TEXT DEFAULT NULL
      );
      INSERT INTO pedidos_new (id, itens_json, estado, criado_em, chave_toque, endereco)
      SELECT id, itens_json, estado, criado_em, chave_toque, ${hasEndereco ? 'endereco' : 'NULL'} FROM pedidos;

      CREATE TABLE historico_estados_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pedido_id INTEGER NOT NULL,
        estado_anterior TEXT,
        estado_novo TEXT NOT NULL CHECK(estado_novo IN ('recebido', 'preparando', 'pronto', 'em_entrega', 'entregue')),
        alterado_em TEXT NOT NULL,
        FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE
      );
      INSERT INTO historico_estados_new (id, pedido_id, estado_anterior, estado_novo, alterado_em)
      SELECT id, pedido_id, estado_anterior, estado_novo, alterado_em FROM historico_estados;

      DROP TABLE historico_estados;
      DROP TABLE pedidos;
      ALTER TABLE pedidos_new RENAME TO pedidos;
      ALTER TABLE historico_estados_new RENAME TO historico_estados;

      CREATE INDEX IF NOT EXISTS idx_pedidos_estado ON pedidos(estado);
      CREATE INDEX IF NOT EXISTS idx_historico_estados_pedido_id ON historico_estados(pedido_id);
    `);
    conn.exec('COMMIT;');
  } catch (err) {
    try {
      conn.exec('ROLLBACK;');
    } catch (_) {
      // ignore rollback errors
    }
    throw err;
  } finally {
    conn.exec('PRAGMA foreign_keys = ON;');
  }
}

function createOrder({ itens, chave_toque, endereco = null }) {
  const normalizedItens = normalizeItens(itens);
  const normalizedEndereco = normalizeEndereco(endereco);

  return runInTransaction((conn) => {
    const existing = conn
      .prepare(
        'SELECT id, itens_json, estado, criado_em, chave_toque, endereco FROM pedidos WHERE chave_toque = ?'
      )
      .get(chave_toque);

    if (existing) {
      return { pedido: rowToPedido(existing), created: false };
    }

    const criadoEm = new Date().toISOString();
    const itensJson = JSON.stringify(normalizedItens);

    const insertResult = conn
      .prepare(
        'INSERT INTO pedidos (itens_json, estado, criado_em, chave_toque, endereco) VALUES (?, ?, ?, ?, ?)'
      )
      .run(itensJson, 'recebido', criadoEm, chave_toque, normalizedEndereco);

    const pedidoId = Number(insertResult.lastInsertRowid);

    conn
      .prepare(
        'INSERT INTO historico_estados (pedido_id, estado_anterior, estado_novo, alterado_em) VALUES (?, ?, ?, ?)'
      )
      .run(pedidoId, null, 'recebido', criadoEm);

    return {
      pedido: {
        id: pedidoId,
        itens: normalizedItens,
        estado: 'recebido',
        criado_em: criadoEm,
        chave_toque,
        endereco: normalizedEndereco,
      },
      created: true,
    };
  });
}

function listOrders(estado) {
  const conn = getDb();
  const rows = estado
    ? conn
        .prepare(
          'SELECT id, itens_json, estado, criado_em, chave_toque, endereco FROM pedidos WHERE estado = ? ORDER BY id ASC'
        )
        .all(estado)
    : conn
        .prepare(
          'SELECT id, itens_json, estado, criado_em, chave_toque, endereco FROM pedidos ORDER BY id ASC'
        )
        .all();

  return rows.map(rowToPedido);
}

function getOrderById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  const conn = getDb();
  const row = conn
    .prepare(
      'SELECT id, itens_json, estado, criado_em, chave_toque, endereco FROM pedidos WHERE id = ?'
    )
    .get(numericId);

  return row ? rowToPedido(row) : null;
}

function updateOrderState(id, novoEstado) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return { status: 'not_found' };
  }

  return runInTransaction((conn) => {
    const row = conn
      .prepare(
        'SELECT id, itens_json, estado, criado_em, chave_toque, endereco FROM pedidos WHERE id = ?'
      )
      .get(numericId);

    if (!row) {
      return { status: 'not_found' };
    }

    if (VALID_TRANSITIONS[row.estado] !== novoEstado) {
      return { status: 'invalid_transition', current: row.estado };
    }

    const alteradoEm = new Date().toISOString();

    conn
      .prepare('UPDATE pedidos SET estado = ? WHERE id = ?')
      .run(novoEstado, numericId);

    conn
      .prepare(
        'INSERT INTO historico_estados (pedido_id, estado_anterior, estado_novo, alterado_em) VALUES (?, ?, ?, ?)'
      )
      .run(numericId, row.estado, novoEstado, alteradoEm);

    return {
      status: 'ok',
      pedido: rowToPedido({ ...row, estado: novoEstado }),
    };
  });
}

function getOrderHistory(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return [];
  }

  const conn = getDb();
  const rows = conn
    .prepare(
      'SELECT id, pedido_id, estado_anterior, estado_novo, alterado_em FROM historico_estados WHERE pedido_id = ? ORDER BY id ASC'
    )
    .all(numericId);

  return rows.map((row) => ({
    id: Number(row.id),
    pedido_id: Number(row.pedido_id),
    estado_anterior: row.estado_anterior,
    estado_novo: row.estado_novo,
    alterado_em: row.alterado_em,
  }));
}

function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}

module.exports = {
  initDb,
  createOrder,
  listOrders,
  getOrderById,
  updateOrderState,
  getOrderHistory,
  closeDb,
};
