(function () {
  'use strict';

  const HIGHLIGHT_DURATION_MS = 7000;
  const RECONNECT_FALLBACK_MS = 3000;

  const listaPreparando = document.getElementById('lista-preparando');
  const listaPronto = document.getElementById('lista-pronto');
  const countPreparando = document.getElementById('count-preparando');
  const countPronto = document.getElementById('count-pronto');
  const sseStatus = document.getElementById('sse-status');
  const sseStatusText = document.getElementById('sse-status-text');
  const errorBanner = document.getElementById('error-banner');

  /** @type {Map<number, { id: number, estado: string }>} */
  const ordersById = new Map();

  /** @type {Map<number, number>} */
  const prontoArrivalOrder = new Map();

  /** @type {Map<number, number>} */
  const highlightTimers = new Map();

  let arrivalCounter = 0;
  let eventSource = null;
  let reconnectTimer = null;
  let hasLoadedOnce = false;

  function setConnectionState(isLive) {
    if (isLive) {
      sseStatus.classList.add('is-live');
      sseStatus.classList.remove('is-reconnecting');
      sseStatusText.textContent = 'Ao vivo';
    } else {
      sseStatus.classList.remove('is-live');
      sseStatus.classList.add('is-reconnecting');
      sseStatusText.textContent = 'Reconectando...';
    }
  }

  function showError(message) {
    if (!message) {
      errorBanner.textContent = '';
      errorBanner.classList.remove('is-visible');
      return;
    }
    errorBanner.textContent = message;
    errorBanner.classList.add('is-visible');
  }

  function triggerProntoHighlight(orderId) {
    if (highlightTimers.has(orderId)) {
      window.clearTimeout(highlightTimers.get(orderId));
    }

    const timerId = window.setTimeout(() => {
      highlightTimers.delete(orderId);
      render();
    }, HIGHLIGHT_DURATION_MS);

    highlightTimers.set(orderId, timerId);
  }

  function clearProntoHighlight(orderId) {
    if (highlightTimers.has(orderId)) {
      window.clearTimeout(highlightTimers.get(orderId));
      highlightTimers.delete(orderId);
    }
  }

  function upsertOrder(pedido, isLiveEvent) {
    if (!pedido || pedido.id == null || typeof pedido.estado !== 'string') {
      return;
    }

    const id = Number(pedido.id);
    if (!Number.isFinite(id)) {
      return;
    }

    const prev = ordersById.get(id);
    ordersById.set(id, { ...pedido, id });

    if (pedido.estado === 'pronto') {
      const justBecamePronto = !prev || prev.estado !== 'pronto';
      if (isLiveEvent && justBecamePronto) {
        arrivalCounter += 1;
        prontoArrivalOrder.set(id, arrivalCounter);
        triggerProntoHighlight(id);
      } else if (!prontoArrivalOrder.has(id)) {
        arrivalCounter += 1;
        prontoArrivalOrder.set(id, arrivalCounter);
      }
    } else {
      clearProntoHighlight(id);
      prontoArrivalOrder.delete(id);
    }
  }

  function createOrderCard(pedido, variant) {
    const card = document.createElement('article');
    card.className = `order-card order-card--${variant}`;
    card.dataset.orderId = String(pedido.id);

    const isHighlighted = variant === 'pronto' && highlightTimers.has(pedido.id);
    if (isHighlighted) {
      card.classList.add('order-card--novo-pronto');
    }

    const numberEl = document.createElement('div');
    numberEl.className = 'order-number';
    numberEl.textContent = `#${pedido.id}`;
    card.appendChild(numberEl);

    if (isHighlighted) {
      const tagEl = document.createElement('div');
      tagEl.className = 'order-tag';
      tagEl.textContent = 'Retire agora';
      card.appendChild(tagEl);
    }

    return card;
  }

  function renderColumn(container, countEl, orders, variant, emptyText) {
    countEl.textContent = String(orders.length);

    const fragment = document.createDocumentFragment();
    if (orders.length === 0) {
      const emptyEl = document.createElement('div');
      emptyEl.className = 'empty-state';
      emptyEl.textContent = emptyText;
      fragment.appendChild(emptyEl);
    } else {
      for (const pedido of orders) {
        fragment.appendChild(createOrderCard(pedido, variant));
      }
    }

    container.replaceChildren(fragment);
  }

  function render() {
    const preparando = [];
    const pronto = [];

    for (const pedido of ordersById.values()) {
      if (pedido.estado === 'preparando') {
        preparando.push(pedido);
      } else if (pedido.estado === 'pronto') {
        pronto.push(pedido);
      }
    }

    preparando.sort((a, b) => a.id - b.id);
    pronto.sort((a, b) => {
      const orderA = prontoArrivalOrder.get(a.id) || a.id;
      const orderB = prontoArrivalOrder.get(b.id) || b.id;
      if (orderB !== orderA) {
        return orderB - orderA;
      }
      return b.id - a.id;
    });

    renderColumn(
      listaPreparando,
      countPreparando,
      preparando,
      'preparando',
      'Nenhum pedido em preparo no momento.'
    );
    renderColumn(
      listaPronto,
      countPronto,
      pronto,
      'pronto',
      'Nenhum pedido pronto para retirada.'
    );
  }

  async function fetchInitialOrders(isReconnectSync) {
    try {
      const response = await fetch('/pedidos', {
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const pedidos = await response.json();
      if (!Array.isArray(pedidos)) {
        throw new Error('Formato de resposta inválido em /pedidos');
      }

      const nextIds = new Set();
      for (const pedido of pedidos) {
        if (pedido && pedido.id != null) {
          nextIds.add(Number(pedido.id));
        }
        upsertOrder(pedido, isReconnectSync);
      }

      for (const existingId of ordersById.keys()) {
        if (!nextIds.has(existingId)) {
          ordersById.delete(existingId);
          clearProntoHighlight(existingId);
          prontoArrivalOrder.delete(existingId);
        }
      }

      hasLoadedOnce = true;
      showError('');
      render();
    } catch (err) {
      showError(`Não foi possível carregar os pedidos (${err.message}).`);
    }
  }

  function connectSse() {
    if (reconnectTimer !== null) {
      window.clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }

    if (eventSource) {
      eventSource.close();
    }

    const es = new EventSource('/eventos');
    eventSource = es;

    es.onopen = () => {
      setConnectionState(true);
      if (hasLoadedOnce) {
        fetchInitialOrders(true);
      }
    };

    es.onmessage = (event) => {
      try {
        const pedido = JSON.parse(event.data);
        upsertOrder(pedido, true);
        render();
      } catch (err) {
        console.error('Erro ao processar evento SSE:', err);
      }
    };

    es.onerror = () => {
      setConnectionState(false);
      if (es.readyState === EventSource.CLOSED && reconnectTimer === null) {
        reconnectTimer = window.setTimeout(() => {
          reconnectTimer = null;
          connectSse();
        }, RECONNECT_FALLBACK_MS);
      }
    };
  }

  window.addEventListener('beforeunload', () => {
    if (eventSource) {
      eventSource.close();
    }
  });

  fetchInitialOrders(false).finally(() => {
    connectSse();
  });
})();
