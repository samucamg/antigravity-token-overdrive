'use strict';

const db = require('./db');
const { createApp, closeSseClients } = require('./api');

function startServer(portOverride) {
  db.initDb();
  const app = createApp();
  const port = Number(portOverride !== undefined ? portOverride : process.env.PORT) || 3000;

  const server = app.listen(port, () => {
    const baseUrl = `http://localhost:${port}`;
    console.log(`Hamburgueria rodando na porta ${port}`);
    console.log(`  Celular: ${baseUrl}/celular.html`);
    console.log(`  Cozinha: ${baseUrl}/cozinha.html`);
    console.log(`  Balcão:  ${baseUrl}/balcao.html`);
    console.log(`  Motoboy: ${baseUrl}/motoboy.html`);
  });

  let shuttingDown = false;
  function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`Encerrando servidor (${signal})...`);

    closeSseClients();
    if (typeof server.closeIdleConnections === 'function') {
      server.closeIdleConnections();
    }

    const forceTimer = setTimeout(() => {
      db.closeDb();
      process.exit(0);
    }, 3000);
    if (typeof forceTimer.unref === 'function') {
      forceTimer.unref();
    }

    server.close(() => {
      clearTimeout(forceTimer);
      db.closeDb();
      process.exit(0);
    });
  }

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));

  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = {
  startServer
};
