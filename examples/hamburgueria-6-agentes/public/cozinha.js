(function () {
  'use strict';

  const ordersById = new Map();
  const pendingIds = new Set();
  const freshNewIds = new Set();

  let initialLoadDone = false;
  let wasDisconnected = false;
  let eventSource = null;
  let audioCtx = null;
  let errorTimer = null;

  const els = {
    countRecebido: document.getElementById('count-recebido'),
    countPreparando: document.getElementById('count-preparando'),
    countPronto: document.getElementById('count-pronto'),
    laneRecebidoCount: document.getElementById('lane-recebido-count'),
    lanePreparandoCount: document.getElementById('lane-preparando-count'),
    listRecebido: document.getElementById('list-recebido'),
    listPreparando: document.getElementById('list-preparando'),
    readyChips: document.getElementById('ready-chips'),
    sseStatus: document.getElementById('sse-status'),
    sseLabel: document.getElementById('sse-label'),
    soundBtn: document.getElementById('sound-btn'),
    soundLabel: document.getElementById('sound-label'),
    errorBanner: document.getElementById('error-banner'),
    errorText: document.getElementById('error-text'),
    errorClose: document.getElementById('error-close')
  };

  function showError(message) {
    els.errorText.textContent = message;
    els.errorBanner.classList.add('visible');
    if (errorTimer) {
      clearTimeout(errorTimer);
    }
    errorTimer = setTimeout(hideError, 7000);
  }

  function hideError() {
    els.errorBanner.classList.remove('visible');
    if (errorTimer) {
      clearTimeout(errorTimer);
      errorTimer = null;
    }
  }

  function setSseStatus(state) {
    els.sseStatus.classList.remove('online', 'reconnecting');
    if (state === 'online') {
      els.sseStatus.classList.add('online');
      els.sseLabel.textContent = 'Ao vivo';
    } else if (state === 'reconnecting') {
      els.sseStatus.classList.add('reconnecting');
      els.sseLabel.textContent = 'Reconectando...';
    } else {
      els.sseLabel.textContent = 'Conectando...';
    }
  }

  function getAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return null;
    }
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    return audioCtx;
  }

  function updateSoundButtonUi() {
    if (!audioCtx) {
      const supported = Boolean(window.AudioContext || window.webkitAudioContext);
      els.soundLabel.textContent = supported ? 'Ativar som' : 'Som indisponível';
      els.soundBtn.disabled = !supported;
      els.soundBtn.classList.remove('active');
      return;
    }
    if (audioCtx.state === 'running') {
      els.soundLabel.textContent = 'Som ativo · Testar';
      els.soundBtn.classList.add('active');
    } else {
      els.soundLabel.textContent = 'Ativar som';
      els.soundBtn.classList.remove('active');
    }
  }

  async function unlockAudio() {
    const ctx = getAudioContext();
    if (!ctx) {
      updateSoundButtonUi();
      return false;
    }
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch (_err) {
        updateSoundButtonUi();
        return false;
      }
    }
    updateSoundButtonUi();
    return ctx.state === 'running';
  }

  function scheduleBeep(ctx, startTime, frequency, duration, peakGain) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequency, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  async function playNewOrderChime() {
    const ctx = getAudioContext();
    if (!ctx) {
      return;
    }
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch (_err) {
        updateSoundButtonUi();
        return;
      }
    }
    updateSoundButtonUi();
    if (ctx.state !== 'running') {
      return;
    }

    const now = ctx.currentTime + 0.01;
    scheduleBeep(ctx, now, 880, 0.13, 0.18);
    scheduleBeep(ctx, now + 0.16, 1174.66, 0.18, 0.2);
  }

  function formatOrderTime(isoString) {
    if (!isoString) {
      return '';
    }
    const created = new Date(isoString);
    if (Number.isNaN(created.getTime())) {
      return '';
    }
    const hh = String(created.getHours()).padStart(2, '0');
    const mm = String(created.getMinutes()).padStart(2, '0');
    const diffMin = Math.max(0, Math.floor((Date.now() - created.getTime()) / 60000));
    const elapsed = diffMin === 0 ? 'agora' : diffMin + ' min';
    return hh + ':' + mm + ' · ' + elapsed;
  }

  function collectObservations(pedido) {
    const obsList = [];
    if (typeof pedido.obs === 'string' && pedido.obs.trim()) {
      obsList.push(pedido.obs.trim());
    }
    const itens = Array.isArray(pedido.itens) ? pedido.itens : [];
    const itemsWithObs = itens.filter(
      (item) => item && typeof item.obs === 'string' && item.obs.trim().length > 0
    );

    if (itemsWithObs.length === 1 && itens.length <= 1) {
      obsList.push(itemsWithObs[0].obs.trim());
    } else if (itemsWithObs.length > 0) {
      const uniqueObs = new Set(itemsWithObs.map((i) => i.obs.trim()));
      if (uniqueObs.size === 1 && itens.length === itemsWithObs.length) {
        obsList.push(itemsWithObs[0].obs.trim());
      } else {
        for (const item of itemsWithObs) {
          const itemLabel = item.nome ? String(item.nome).trim() : 'Item';
          obsList.push(itemLabel + ': ' + item.obs.trim());
        }
      }
    }
    return obsList;
  }

  function createOrderCard(pedido) {
    const card = document.createElement('article');
    const isNew = freshNewIds.has(pedido.id);
    card.className = 'card estado-' + pedido.estado + (isNew ? ' is-new' : '');
    card.dataset.orderId = String(pedido.id);

    // Header
    const header = document.createElement('div');
    header.className = 'card-header';

    const numEl = document.createElement('div');
    numEl.className = 'order-number';
    numEl.textContent = '#' + pedido.id;

    const meta = document.createElement('div');
    meta.className = 'card-meta';

    const badge = document.createElement('span');
    badge.className = 'state-badge ' + pedido.estado;
    badge.textContent = pedido.estado.toUpperCase();

    const timeEl = document.createElement('span');
    timeEl.className = 'order-time';
    timeEl.textContent = formatOrderTime(pedido.criado_em);

    meta.appendChild(badge);
    if (timeEl.textContent) {
      meta.appendChild(timeEl);
    }

    header.appendChild(numEl);
    header.appendChild(meta);
    card.appendChild(header);

    // Body
    const body = document.createElement('div');
    body.className = 'card-body';

    const ul = document.createElement('ul');
    ul.className = 'items-list';

    const itens = Array.isArray(pedido.itens) ? pedido.itens : [];
    for (const item of itens) {
      if (!item) continue;
      const li = document.createElement('li');
      li.className = 'item-row';

      const qtySpan = document.createElement('span');
      qtySpan.className = 'item-qty';
      qtySpan.textContent = (item.qtd || 1) + 'x';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'item-name';
      nameSpan.textContent = item.nome || 'Item';

      li.appendChild(qtySpan);
      li.appendChild(nameSpan);
      ul.appendChild(li);
    }
    body.appendChild(ul);

    const observations = collectObservations(pedido);
    if (observations.length > 0) {
      const obsBox = document.createElement('div');
      obsBox.className = 'obs-alert';

      const obsLabel = document.createElement('span');
      obsLabel.className = 'obs-label';
      obsLabel.textContent = 'OBS:';

      const obsText = document.createTextNode(observations.join(' | '));
      obsBox.appendChild(obsLabel);
      obsBox.appendChild(obsText);
      body.appendChild(obsBox);
    }

    card.appendChild(body);

    // Actions
    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const btn = document.createElement('button');
    btn.type = 'button';
    const isPending = pendingIds.has(pedido.id);
    btn.disabled = isPending;

    if (pedido.estado === 'recebido') {
      btn.className = 'action-btn to-preparando';
      btn.textContent = isPending ? 'Atualizando...' : 'Preparando';
      btn.addEventListener('click', function () {
        advanceOrder(pedido.id, 'preparando');
      });
    } else if (pedido.estado === 'preparando') {
      btn.className = 'action-btn to-pronto';
      btn.textContent = isPending ? 'Atualizando...' : 'Pronto';
      btn.addEventListener('click', function () {
        advanceOrder(pedido.id, 'pronto');
      });
    }

    actions.appendChild(btn);
    card.appendChild(actions);

    return card;
  }

  function renderEmptyState(container, message) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = message;
    container.appendChild(empty);
  }

  function render() {
    const allOrders = Array.from(ordersById.values()).sort((a, b) => a.id - b.id);
    const recebidos = allOrders.filter((o) => o.estado === 'recebido');
    const preparando = allOrders.filter((o) => o.estado === 'preparando');
    const prontos = allOrders.filter((o) => o.estado === 'pronto').sort((a, b) => b.id - a.id);

    els.countRecebido.textContent = String(recebidos.length);
    els.countPreparando.textContent = String(preparando.length);
    els.countPronto.textContent = String(prontos.length);
    els.laneRecebidoCount.textContent = String(recebidos.length);
    els.lanePreparandoCount.textContent = String(preparando.length);

    els.listRecebido.innerHTML = '';
    if (recebidos.length === 0) {
      renderEmptyState(els.listRecebido, 'Nenhum pedido aguardando preparo.');
    } else {
      for (const pedido of recebidos) {
        els.listRecebido.appendChild(createOrderCard(pedido));
      }
    }

    els.listPreparando.innerHTML = '';
    if (preparando.length === 0) {
      renderEmptyState(els.listPreparando, 'Nenhum pedido em preparo no momento.');
    } else {
      for (const pedido of preparando) {
        els.listPreparando.appendChild(createOrderCard(pedido));
      }
    }

    els.readyChips.innerHTML = '';
    const recentProntos = prontos.slice(0, 12);
    if (recentProntos.length === 0) {
      const empty = document.createElement('span');
      empty.className = 'ready-empty';
      empty.textContent = 'Nenhum pedido finalizado ainda.';
      els.readyChips.appendChild(empty);
    } else {
      for (const pedido of recentProntos) {
        const chip = document.createElement('span');
        chip.className = 'ready-chip';
        chip.textContent = '#' + pedido.id;
        els.readyChips.appendChild(chip);
      }
    }
  }

  async function advanceOrder(orderId, targetState) {
    if (pendingIds.has(orderId)) {
      return;
    }
    pendingIds.add(orderId);
    render();

    try {
      const response = await fetch('/pedidos/' + encodeURIComponent(orderId), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: targetState })
      });

      if (!response.ok) {
        let details = 'HTTP ' + response.status;
        try {
          const errBody = await response.json();
          if (errBody && (errBody.error || errBody.message)) {
            details = errBody.error || errBody.message;
          }
        } catch (_parseErr) {
          // ignore non-json error body
        }
        showError('Não foi possível atualizar o pedido #' + orderId + ': ' + details);
        if (response.status === 404 || response.status === 409) {
          await fetchOrders();
        }
        return;
      }

      const updated = await response.json();
      if (updated && updated.id != null) {
        ordersById.set(updated.id, updated);
      }
      hideError();
    } catch (_networkErr) {
      showError('Falha de conexão ao atualizar pedido #' + orderId + '. Tente novamente.');
    } finally {
      pendingIds.delete(orderId);
      render();
    }
  }

  async function fetchOrders() {
    try {
      const response = await fetch('/pedidos', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('HTTP ' + response.status);
      }
      const list = await response.json();
      if (Array.isArray(list)) {
        ordersById.clear();
        for (const pedido of list) {
          if (pedido && pedido.id != null) {
            ordersById.set(pedido.id, pedido);
          }
        }
        render();
      }
    } catch (_err) {
      showError('Erro ao carregar pedidos iniciais. Tentando sincronizar...');
    }
  }

  function handleSseOrder(pedido) {
    if (!pedido || pedido.id == null) {
      return;
    }

    const existing = ordersById.get(pedido.id);
    const isBrandNewReceived = initialLoadDone && !existing && pedido.estado === 'recebido';

    ordersById.set(pedido.id, pedido);

    if (isBrandNewReceived) {
      freshNewIds.add(pedido.id);
      setTimeout(function () {
        freshNewIds.delete(pedido.id);
        const card = document.querySelector('[data-order-id="' + pedido.id + '"]');
        if (card) {
          card.classList.remove('is-new');
        }
      }, 3000);
    }

    render();

    if (isBrandNewReceived) {
      playNewOrderChime();
    }
  }

  function connectSse() {
    if (eventSource) {
      eventSource.close();
    }

    setSseStatus('connecting');
    eventSource = new EventSource('/eventos');

    eventSource.onopen = function () {
      setSseStatus('online');
      if (wasDisconnected) {
        wasDisconnected = false;
        fetchOrders();
      }
    };

    eventSource.onmessage = function (event) {
      if (!event || !event.data) {
        return;
      }
      try {
        const pedido = JSON.parse(event.data);
        handleSseOrder(pedido);
      } catch (_err) {
        // Ignore malformed non-order payloads
      }
    };

    eventSource.onerror = function () {
      wasDisconnected = true;
      setSseStatus('reconnecting');
    };
  }

  function setupInteractions() {
    els.errorClose.addEventListener('click', hideError);

    els.soundBtn.addEventListener('click', async function () {
      await unlockAudio();
      await playNewOrderChime();
    });

    function unlockOnFirstGesture() {
      unlockAudio();
      document.removeEventListener('pointerdown', unlockOnFirstGesture);
      document.removeEventListener('keydown', unlockOnFirstGesture);
    }

    document.addEventListener('pointerdown', unlockOnFirstGesture, { passive: true });
    document.addEventListener('keydown', unlockOnFirstGesture, { passive: true });
  }

  async function init() {
    setupInteractions();
    updateSoundButtonUi();
    await fetchOrders();
    initialLoadDone = true;
    connectSse();

    setInterval(render, 15000);
  }

  init();
})();
