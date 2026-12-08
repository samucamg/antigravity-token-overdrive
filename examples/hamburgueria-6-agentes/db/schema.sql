CREATE TABLE IF NOT EXISTS pedidos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  itens_json TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'recebido' CHECK(estado IN ('recebido', 'preparando', 'pronto', 'em_entrega', 'entregue')),
  criado_em TEXT NOT NULL,
  chave_toque TEXT NOT NULL UNIQUE,
  endereco TEXT DEFAULT NULL
);

CREATE TABLE IF NOT EXISTS historico_estados (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id INTEGER NOT NULL,
  estado_anterior TEXT,
  estado_novo TEXT NOT NULL CHECK(estado_novo IN ('recebido', 'preparando', 'pronto', 'em_entrega', 'entregue')),
  alterado_em TEXT NOT NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_pedidos_estado ON pedidos(estado);
CREATE INDEX IF NOT EXISTS idx_historico_estados_pedido_id ON historico_estados(pedido_id);
