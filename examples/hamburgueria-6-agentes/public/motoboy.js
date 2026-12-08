(() => {
  const MAX_RECENT_DELIVERED = 20;

  const STATE_LABELS = {
    pronto: 'Pronto',
    em_entrega: 'Em entrega',
    entregue: 'Entregue',
  };

  const ordersById = new Map();
  const inFlightIds = new Set();

  let eventSource = null;
  let hasConnectedOnce = false;
  let errorTimer = null;

  const dom = {
    liveIndicator: document.getElementById('live-indicator'),
    liveText: document.getElementById('live-text'),
    countPronto: document.getElementById('count-pronto'),
    countEmEntrega: document.getElementById('count-em-entrega'),
    countEntregue: document.getElementById('count-entregue'),
    countCozinha: document.getElementById('count-cozinha'),
    badgeCountPronto: document.getElementById('badge-count-pronto'),
    badgeCountEmEntrega: document.getElementById('badge-count-em-entrega'),
    badgeCountEntregue: document.getElementById('badge-count-entregue'),
    listPronto: document.getElementById('list-pronto'),
    listEmEntrega: document.getElementById('list-em-entrega'),
    listEntregue: document.getElementById('list-entregue'),
    btnRefresh: document.getElementById('btn-refresh'),
    errorBanner: document.getElementById('error-banner'),
    errorMessage: document.getElementById('error-message'),
    errorClose: document.getElementById('error-close'),
  };

  function formatOrderNumber(id) {
    return `#${String(id).padStart(3, '0')}`;
  }

  function formatTime(value) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  function hasAddress(order) {
    return Boolean(order && typeof order.endereco === 'string' && order.endereco.trim().length > 0);
  }

  function showError(message) {
    dom.errorMessage.textContent = message;
    dom.errorBanner.classList.add('visible');
    if (errorTimer) clearTimeout(errorTimer);
    errorTimer = setTimeout(() => {
      dom.errorBanner.classList.remove('visible');
    }, 6000);
  }

  function clearError() {
    if (errorTimer) {
      clearTimeout(errorTimer);
      errorTimer = null;
    }
    dom.errorBanner.classList.remove('visible');
    dom.errorMessage.textContent = '';
  }

  function setLiveStatus(connected) {
    if (connected) {
      dom.liveIndicator.classList.remove('offline');
      dom.liveText.textContent = 'Ao vivo';
    } else {
      dom.liveIndicator.classList.add('offline');
      dom.liveText.textContent = 'Reconectando...';
    }
  }

  function createEmptyState(text) {
    const div = document.createElement('div');
    div.className = 'empty-state';
    div.textContent = text;
    return div;
  }

  function createOrderCard(order) {
    const card = document.createElement('article');
    card.className = `delivery-card estado-${order.estado}`;
    card.dataset.orderId = String(order.id);

    const top = document.createElement('div');
    top.className = 'card-top';

    const numberEl = document.createElement('div');
    numberEl.className = 'order-number';
    numberEl.textContent = formatOrderNumber(order.id);

    const meta = document.createElement('div');
    meta.className = 'card-meta';

    const badge = document.createElement('span');
    badge.className = `status-badge badge-${order.estado}`;
    badge.textContent = STATE_LABELS[order.estado] || order.estado;
    meta.appendChild(badge);

    const timeText = formatTime(order.criado_em);
    if (timeText) {
      const timeEl = document.createElement('span');
      timeEl.className = 'order-time';
      timeEl.textContent = timeText;
      meta.appendChild(timeEl);
    }

    top.appendChild(numberEl);
    top.appendChild(meta);
    card.appendChild(top);

    const addressBox = document.createElement('div');
    addressBox.className = 'address-box';

    const addressLabel = document.createElement('div');
    addressLabel.className = 'address-label';
    addressLabel.textContent = 'Endereço de entrega';

    const addressText = document.createElement('div');
    addressText.className = 'address-text';
    addressText.textContent = order.endereco.trim();

    addressBox.appendChild(addressLabel);
    addressBox.appendChild(addressText);
    card.appendChild(addressBox);

    const itemsList = document.createElement('ul');
    itemsList.className = 'items-list';

    const items = Array.isArray(order.itens) ? order.itens : [];
    for (const item of items) {
      const li = document.createElement('li');
      li.className = 'item-row';

      const mainRow = document.createElement('div');
      mainRow.className = 'item-main';

      const qtySpan = document.createElement('span');
      qtySpan.className = 'item-qty';
      const qty = item.qtd ?? item.quantidade ?? 1;
      qtySpan.textContent = `${qty}x`;

      const nameSpan = document.createElement('span');
      nameSpan.className = 'item-name';
      nameSpan.textContent = item.nome || 'Item';

      mainRow.appendChild(qtySpan);
      mainRow.appendChild(nameSpan);
      li.appendChild(mainRow);

      if (typeof item.obs === 'string' && item.obs.trim()) {
        const obsEl = document.createElement('div');
        obsEl.className = 'item-obs';
        obsEl.textContent = `Obs: ${item.obs.trim()}`;
        li.appendChild(obsEl);
      }

      itemsList.appendChild(li);
    }
    card.appendChild(itemsList);

    if (order.estado === 'pronto' || order.estado === 'em_entrega') {
      const actions = document.createElement('div');
      actions.className = 'card-actions';

      const btn = document.createElement('button');
      btn.type = 'button';
      const isBusy = inFlightIds.has(order.id);
      btn.disabled = isBusy;

      if (order.estado === 'pronto') {
        btn.className = 'action-btn btn-dispatch';
        btn.textContent = isBusy ? 'Atualizando...' : 'Saiu para entrega';
        btn.addEventListener('click', () => updateOrderState(order.id, 'em_entrega'));
      } else {
        btn.className = 'action-btn btn-complete';
        btn.textContent = isBusy ? 'Atualizando...' : 'Entregue';
        btn.addEventListener('click', () => updateOrderState(order.id, 'entregue'));
      }

      actions.appendChild(btn);
      card.appendChild(actions);
    }

    return card;
  }

  function renderSection(container, orders, emptyMessage) {
    container.replaceChildren();
    if (orders.length === 0) {
      container.appendChild(createEmptyState(emptyMessage));
      return;
    }
    const fragment = document.createDocumentFragment();
    for (const order of orders) {
      fragment.appendChild(createOrderCard(order));
    }
    container.appendChild(fragment);
  }

  function render() {
    const deliveryOrders = Array.from(ordersById.values()).filter(hasAddress);

    const pronto = deliveryOrders
      .filter((o) => o.estado === 'pronto')
      .sort((a, b) => a.id - b.id);

    const emEntrega = deliveryOrders
      .filter((o) => o.estado === 'em_entrega')
      .sort((a, b) => a.id - b.id);

    const entregueAll = deliveryOrders
      .filter((o) => o.estado === 'entregue')
      .sort((a, b) => b.id - a.id);

    const naCozinha = deliveryOrders.filter(
      (o) => o.estado === 'recebido' || o.estado === 'preparando'
    );

    const entregueRecent = entregueAll.slice(0, MAX_RECENT_DELIVERED);

    dom.countPronto.textContent = String(pronto.length);
    dom.countEmEntrega.textContent = String(emEntrega.length);
    dom.countEntregue.textContent = String(entregueAll.length);
    dom.countCozinha.textContent = String(naCozinha.length);

    dom.badgeCountPronto.textContent = String(pronto.length);
    dom.badgeCountEmEntrega.textContent = String(emEntrega.length);
    dom.badgeCountEntregue.textContent = String(entregueRecent.length);

    renderSection(dom.listPronto, pronto, 'Nenhum pedido pronto aguardando motoboy.');
    renderSection(dom.listEmEntrega, emEntrega, 'Nenhuma entrega em rota no momento.');
    renderSection(dom.listEntregue, entregueRecent, 'Nenhuma entrega concluída ainda.');
  }

  function upsertOrder(order) {
    if (!order || typeof order.id !== 'number') return;
    ordersById.set(order.id, order);
    render();
  }

  async function loadInitialOrders() {
    try {
      const response = await fetch('/pedidos', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Falha ao carregar pedidos (HTTP ${response.status}).`);
      }
      const data = await response.json();
      const orders = Array.isArray(data) ? data : data?.pedidos || [];
      ordersById.clear();
      for (const order of orders) {
        if (order && typeof order.id === 'number') {
          ordersById.set(order.id, order);
        }
      }
      render();
    } catch (err) {
      showError(err?.message || 'Não foi possível carregar os pedidos.');
    }
  }

  async function updateOrderState(orderId, nextState) {
    if (inFlightIds.has(orderId)) return;
    inFlightIds.add(orderId);
    clearError();
    render();

    try {
      const response = await fetch(`/pedidos/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nextState }),
      });

      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        const msg =
          body?.error ||
          body?.erro ||
          body?.message ||
          `Erro ao atualizar pedido ${formatOrderNumber(orderId)} (HTTP ${response.status}).`;
        showError(msg);
        if (response.status === 409 || response.status === 404) {
          await loadInitialOrders();
        }
        return;
      }

      const updatedOrder = body?.pedido || body;
      if (updatedOrder && typeof updatedOrder.id === 'number') {
        upsertOrder(updatedOrder);
      } else {
        await loadInitialOrders();
      }
    } catch (err) {
      showError(err?.message || 'Erro de rede ao atualizar status da entrega.');
    } finally {
      inFlightIds.delete(orderId);
      render();
    }
  }

  function handleSsePayload(rawData) {
    if (!rawData) return;
    try {
      const parsed = JSON.parse(rawData);
      const order = parsed && parsed.pedido ? parsed.pedido : parsed;
      if (order && typeof order.id === 'number') {
        upsertOrder(order);
      }
    } catch {
      // Ignore keep-alive or malformed payloads
    }
  }

  function connectEvents() {
    if (eventSource) {
      eventSource.close();
    }

    eventSource = new EventSource('/eventos');

    eventSource.onopen = () => {
      setLiveStatus(true);
      if (hasConnectedOnce) {
        loadInitialOrders();
      }
      hasConnectedOnce = true;
    };

    eventSource.onmessage = (event) => {
      handleSsePayload(event.data);
    };

    eventSource.onerror = () => {
      setLiveStatus(false);
    };
  }

  dom.btnRefresh.addEventListener('click', () => {
    clearError();
    loadInitialOrders();
  });

  dom.errorClose.addEventListener('click', clearError);

  loadInitialOrders();
  connectEvents();
})();
