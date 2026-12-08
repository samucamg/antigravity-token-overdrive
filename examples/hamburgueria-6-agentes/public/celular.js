(function () {
  'use strict';

  const MENU = [
    {
      id: 'x-bacon',
      nome: 'X-Bacon Artesanal',
      preco: 34.9,
      descricao:
        'Blend bovino 180g na brasa, bacon crocante, queijo prato derretido, alface americana e maionese da casa no pão brioche.',
      svg: `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="bunTop1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f6b352"/>
              <stop offset="100%" stop-color="#c97224"/>
            </linearGradient>
            <linearGradient id="patty1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#6e3820"/>
              <stop offset="100%" stop-color="#421e10"/>
            </linearGradient>
          </defs>
          <ellipse cx="50" cy="87" rx="36" ry="5" fill="#000000" opacity="0.45"/>
          <path d="M16 70 Q16 82 50 82 Q84 82 84 70 Z" fill="#c97224"/>
          <rect x="14" y="56" width="72" height="14" rx="7" fill="url(#patty1)"/>
          <path d="M15 56 L30 64 L44 56 L58 65 L72 56 L85 61 L85 53 L15 53 Z" fill="#facc15"/>
          <path d="M18 48 Q32 42 46 49 Q62 54 82 46 L80 53 Q60 59 44 54 Q30 48 18 53 Z" fill="#b91c1c"/>
          <path d="M22 47 Q34 43 46 48 Q62 52 78 46" stroke="#fca5a5" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M14 44 Q24 38 34 44 Q44 50 54 44 Q64 38 74 44 Q82 48 86 43 L84 50 Q74 52 64 48 Q54 53 44 48 Q34 53 24 48 L15 49 Z" fill="#22c55e"/>
          <path d="M16 42 Q18 16 50 16 Q82 16 84 42 Z" fill="url(#bunTop1)"/>
          <ellipse cx="36" cy="25" rx="3" ry="1.6" fill="#fef3c7" transform="rotate(-15 36 25)"/>
          <ellipse cx="52" cy="22" rx="3" ry="1.6" fill="#fef3c7" transform="rotate(10 52 22)"/>
          <ellipse cx="66" cy="27" rx="3" ry="1.6" fill="#fef3c7" transform="rotate(20 66 27)"/>
          <ellipse cx="44" cy="31" rx="2.8" ry="1.5" fill="#fef3c7"/>
          <ellipse cx="60" cy="33" rx="2.8" ry="1.5" fill="#fef3c7" transform="rotate(-10 60 33)"/>
        </svg>
      `
    },
    {
      id: 'duplo-smash',
      nome: 'Duplo Smash Cheddar',
      preco: 38.9,
      descricao:
        'Dois smash burgers 100g com crosta tostada, cheddar cremoso duplo, cebola caramelizada e picles no brioche selado.',
      svg: `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="bunTop2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f7b955"/>
              <stop offset="100%" stop-color="#bf681e"/>
            </linearGradient>
            <linearGradient id="smash2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#5c2d18"/>
              <stop offset="100%" stop-color="#35160a"/>
            </linearGradient>
          </defs>
          <ellipse cx="50" cy="88" rx="36" ry="5" fill="#000000" opacity="0.45"/>
          <path d="M16 74 Q16 84 50 84 Q84 84 84 74 Z" fill="#bf681e"/>
          <rect x="13" y="63" width="74" height="11" rx="5" fill="url(#smash2)"/>
          <path d="M15 62 L32 71 L49 62 L66 72 L85 62 L85 59 L15 59 Z" fill="#f59e0b"/>
          <rect x="14" y="49" width="72" height="11" rx="5" fill="url(#smash2)"/>
          <path d="M16 48 L35 58 L54 48 L72 58 L84 49 L84 45 L16 45 Z" fill="#fbbf24"/>
          <ellipse cx="34" cy="44" rx="8" ry="3" fill="#65a30d"/>
          <ellipse cx="64" cy="44" rx="8" ry="3" fill="#84cc16"/>
          <path d="M22 41 Q38 36 52 41 Q66 45 78 40" stroke="#78350f" stroke-width="3.5" fill="none" stroke-linecap="round"/>
          <path d="M16 39 Q20 14 50 14 Q80 14 84 39 Z" fill="url(#bunTop2)"/>
          <ellipse cx="38" cy="22" rx="3" ry="1.5" fill="#fef3c7" transform="rotate(-12 38 22)"/>
          <ellipse cx="55" cy="21" rx="3" ry="1.5" fill="#fef3c7" transform="rotate(14 55 21)"/>
          <ellipse cx="66" cy="27" rx="2.8" ry="1.4" fill="#fef3c7"/>
        </svg>
      `
    },
    {
      id: 'frango-crispy',
      nome: 'Frango Crispy',
      preco: 31.9,
      descricao:
        'Sobrecoxa empanada extra crocante, coleslaw fresco, queijo muçarela e molho honey mustard artesanal.',
      svg: `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="bunTop3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#fcd34d"/>
              <stop offset="100%" stop-color="#d97706"/>
            </linearGradient>
            <linearGradient id="crispy3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
          </defs>
          <ellipse cx="50" cy="87" rx="36" ry="5" fill="#000000" opacity="0.45"/>
          <path d="M17 70 Q17 82 50 82 Q83 82 83 70 Z" fill="#d97706"/>
          <path d="M13 58 Q18 51 28 53 Q38 49 49 53 Q62 49 74 53 Q86 52 87 60 Q85 69 74 68 Q60 71 48 68 Q34 71 22 68 Q12 67 13 58 Z" fill="url(#crispy3)"/>
          <circle cx="30" cy="59" r="2" fill="#fde68a" opacity="0.7"/>
          <circle cx="52" cy="61" r="2.2" fill="#fde68a" opacity="0.7"/>
          <circle cx="70" cy="58" r="1.8" fill="#fde68a" opacity="0.7"/>
          <path d="M18 52 L82 52 L78 56 L58 53 L42 57 L22 54 Z" fill="#f8fafc"/>
          <path d="M18 45 Q30 40 42 46 Q54 50 66 44 Q76 41 82 46 L80 51 L20 51 Z" fill="#86efac"/>
          <path d="M26 45 L74 45" stroke="#a855f7" stroke-width="2.5" stroke-dasharray="6 5" stroke-linecap="round"/>
          <path d="M17 42 Q20 17 50 17 Q80 17 83 42 Z" fill="url(#bunTop3)"/>
          <ellipse cx="42" cy="25" rx="3" ry="1.5" fill="#fffbeb"/>
          <ellipse cx="58" cy="24" rx="3" ry="1.5" fill="#fffbeb" transform="rotate(15 58 24)"/>
        </svg>
      `
    },
    {
      id: 'veggie-grelhado',
      nome: 'Veggie Grelhado',
      preco: 32.9,
      descricao:
        'Hambúrguer de grão-de-bico e cogumelos na chapa, queijo coalho grelhado, rúcula, tomate confit e pesto.',
      svg: `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="bunTop4" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#e7a65c"/>
              <stop offset="100%" stop-color="#a16228"/>
            </linearGradient>
            <linearGradient id="veggie4" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#6b4f35"/>
              <stop offset="100%" stop-color="#3f2e1e"/>
            </linearGradient>
          </defs>
          <ellipse cx="50" cy="87" rx="36" ry="5" fill="#000000" opacity="0.45"/>
          <path d="M17 70 Q17 82 50 82 Q83 82 83 70 Z" fill="#a16228"/>
          <rect x="15" y="56" width="70" height="14" rx="6" fill="url(#veggie4)"/>
          <rect x="20" y="48" width="60" height="8" rx="3" fill="#fef3c7"/>
          <line x1="28" y1="48" x2="34" y2="56" stroke="#b45309" stroke-width="2"/>
          <line x1="46" y1="48" x2="52" y2="56" stroke="#b45309" stroke-width="2"/>
          <line x1="64" y1="48" x2="70" y2="56" stroke="#b45309" stroke-width="2"/>
          <rect x="18" y="43" width="64" height="5" rx="2.5" fill="#ef4444"/>
          <path d="M14 42 Q26 33 38 40 Q50 32 62 40 Q74 33 86 42 L82 46 L18 46 Z" fill="#16a34a"/>
          <path d="M17 40 Q20 16 50 16 Q80 16 83 40 Z" fill="url(#bunTop4)"/>
          <ellipse cx="35" cy="24" rx="2.8" ry="1.5" fill="#fef3c7" transform="rotate(-15 35 24)"/>
          <ellipse cx="50" cy="21" rx="2.8" ry="1.5" fill="#fef3c7"/>
          <ellipse cx="64" cy="25" rx="2.8" ry="1.5" fill="#fef3c7" transform="rotate(18 64 25)"/>
        </svg>
      `
    }
  ];

  const dom = {
    cartPill: document.getElementById('cart-pill'),
    menuView: document.getElementById('menu-view'),
    menuList: document.getElementById('menu-list'),
    modoRetirar: document.getElementById('modo-retirar'),
    modoEntregar: document.getElementById('modo-entregar'),
    labelRetirar: document.getElementById('label-retirar'),
    labelEntregar: document.getElementById('label-entregar'),
    enderecoWrap: document.getElementById('endereco-wrap'),
    enderecoInput: document.getElementById('endereco-entrega'),
    obsGeral: document.getElementById('obs-geral'),
    summaryCount: document.getElementById('summary-count'),
    summaryTotal: document.getElementById('summary-total'),
    erroBanner: document.getElementById('erro-banner'),
    btnPedir: document.getElementById('btn-pedir'),
    chaveDebug: document.getElementById('chave-debug'),
    confirmacaoView: document.getElementById('confirmacao-view'),
    confirmKicker: document.getElementById('confirm-kicker'),
    pedidoNumero: document.getElementById('pedido-numero'),
    pedidoEstado: document.getElementById('pedido-estado'),
    confirmHint: document.getElementById('confirm-hint'),
    pedidoItens: document.getElementById('pedido-itens'),
    btnNovoPedido: document.getElementById('btn-novo-pedido'),
    confirmMeta: document.getElementById('confirm-meta')
  };

  function generateUUID() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function formatBRL(value) {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function formatOrderNumber(id) {
    return '#' + String(id).padStart(3, '0');
  }

  const state = {
    quantities: new Map(MENU.map((item) => [item.id, 0])),
    itemObs: new Map(MENU.map((item) => [item.id, ''])),
    generalObs: '',
    chaveToque: generateUUID(),
    isSubmitting: false,
    confirmedOrderId: null,
    eventSource: null
  };

  function clearError() {
    dom.erroBanner.textContent = '';
    dom.erroBanner.hidden = true;
  }

  function showError(message) {
    dom.erroBanner.textContent = message;
    dom.erroBanner.hidden = false;
  }

  function updateSummary() {
    let totalCount = 0;
    let totalPrice = 0;

    for (const item of MENU) {
      const qty = state.quantities.get(item.id) || 0;
      totalCount += qty;
      totalPrice += qty * item.preco;

      const card = document.querySelector(`[data-item-id="${item.id}"]`);
      if (card) {
        card.classList.toggle('selected', qty > 0);
        const qtyEl = card.querySelector('.stepper-qty');
        const minusBtn = card.querySelector('.stepper-btn.minus');
        const subtotalEl = card.querySelector('.burger-subtotal');
        const obsWrap = card.querySelector('.item-obs-wrap');

        if (qtyEl) qtyEl.textContent = String(qty);
        if (minusBtn) minusBtn.disabled = qty <= 0;
        if (subtotalEl) {
          subtotalEl.innerHTML = qty > 0
            ? `Subtotal: <strong>${formatBRL(qty * item.preco)}</strong>`
            : 'Toque em + para adicionar';
        }
        if (obsWrap) {
          obsWrap.hidden = qty <= 0;
        }
      }
    }

    const itemLabel = totalCount === 1 ? '1 item' : `${totalCount} itens`;
    dom.cartPill.textContent = itemLabel;
    dom.cartPill.classList.toggle('has-items', totalCount > 0);
    dom.summaryCount.textContent =
      totalCount === 1 ? '1 item selecionado' : `${totalCount} itens selecionados`;
    dom.summaryTotal.textContent = formatBRL(totalPrice);
    dom.chaveDebug.textContent = `Chave da tentativa: ${state.chaveToque}`;
  }

  function renderMenu() {
    dom.menuList.innerHTML = '';

    for (const item of MENU) {
      const card = document.createElement('article');
      card.className = 'burger-card';
      card.dataset.itemId = item.id;

      const main = document.createElement('div');
      main.className = 'burger-main';

      const art = document.createElement('div');
      art.className = 'burger-art';
      art.innerHTML = item.svg;

      const info = document.createElement('div');
      info.className = 'burger-info';

      const header = document.createElement('div');
      header.className = 'burger-header';

      const nameEl = document.createElement('h3');
      nameEl.className = 'burger-name';
      nameEl.textContent = item.nome;

      const priceEl = document.createElement('span');
      priceEl.className = 'burger-price';
      priceEl.textContent = formatBRL(item.preco);

      header.appendChild(nameEl);
      header.appendChild(priceEl);

      const descEl = document.createElement('p');
      descEl.className = 'burger-desc';
      descEl.textContent = item.descricao;

      info.appendChild(header);
      info.appendChild(descEl);

      main.appendChild(art);
      main.appendChild(info);

      const controls = document.createElement('div');
      controls.className = 'burger-controls';

      const subtotal = document.createElement('span');
      subtotal.className = 'burger-subtotal';
      subtotal.textContent = 'Toque em + para adicionar';

      const stepper = document.createElement('div');
      stepper.className = 'stepper';

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'stepper-btn minus';
      minusBtn.textContent = '−';
      minusBtn.setAttribute('aria-label', `Remover 1 ${item.nome}`);
      minusBtn.addEventListener('click', () => {
        const current = state.quantities.get(item.id) || 0;
        if (current > 0) {
          state.quantities.set(item.id, current - 1);
          clearError();
          updateSummary();
        }
      });

      const qtySpan = document.createElement('span');
      qtySpan.className = 'stepper-qty';
      qtySpan.textContent = '0';
      qtySpan.setAttribute('aria-live', 'polite');

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'stepper-btn plus';
      plusBtn.textContent = '+';
      plusBtn.setAttribute('aria-label', `Adicionar 1 ${item.nome}`);
      plusBtn.addEventListener('click', () => {
        const current = state.quantities.get(item.id) || 0;
        if (current < 99) {
          state.quantities.set(item.id, current + 1);
          clearError();
          updateSummary();
        }
      });

      stepper.appendChild(minusBtn);
      stepper.appendChild(qtySpan);
      stepper.appendChild(plusBtn);

      controls.appendChild(subtotal);
      controls.appendChild(stepper);

      const obsWrap = document.createElement('div');
      obsWrap.className = 'item-obs-wrap';
      obsWrap.hidden = true;

      const obsLabel = document.createElement('label');
      obsLabel.className = 'field-label';
      const obsInputId = `obs-${item.id}`;
      obsLabel.htmlFor = obsInputId;
      obsLabel.textContent = `Observação para ${item.nome} (opcional)`;

      const obsInput = document.createElement('input');
      obsInput.id = obsInputId;
      obsInput.className = 'text-input';
      obsInput.type = 'text';
      obsInput.maxLength = 160;
      obsInput.placeholder = 'Ex.: sem cebola, ponto bem passado';
      obsInput.autocomplete = 'off';
      obsInput.addEventListener('input', (event) => {
        state.itemObs.set(item.id, event.target.value);
      });

      obsWrap.appendChild(obsLabel);
      obsWrap.appendChild(obsInput);

      card.appendChild(main);
      card.appendChild(controls);
      card.appendChild(obsWrap);
      dom.menuList.appendChild(card);
    }

    updateSummary();
  }

  function buildOrderItems() {
    const generalObs = state.generalObs.trim();
    const itens = [];

    for (const item of MENU) {
      const qtd = state.quantities.get(item.id) || 0;
      if (qtd <= 0) continue;

      const specificObs = (state.itemObs.get(item.id) || '').trim();
      const combinedObs = [specificObs, generalObs].filter(Boolean).join('; ');

      itens.push({
        nome: item.nome,
        qtd,
        obs: combinedObs
      });
    }

    return itens;
  }

  function setDeliveryMode(mode) {
    const isDelivery = mode === 'entregar';
    state.deliveryMode = isDelivery ? 'entregar' : 'retirar';
    if (dom.modoRetirar) dom.modoRetirar.checked = !isDelivery;
    if (dom.modoEntregar) dom.modoEntregar.checked = isDelivery;
    if (dom.labelRetirar) dom.labelRetirar.classList.toggle('is-active', !isDelivery);
    if (dom.labelEntregar) dom.labelEntregar.classList.toggle('is-active', isDelivery);
    if (dom.enderecoWrap) dom.enderecoWrap.hidden = !isDelivery;
    if (dom.enderecoInput) {
      dom.enderecoInput.required = isDelivery;
      if (!isDelivery) {
        dom.enderecoInput.classList.remove('is-invalid');
      }
    }
    clearError();
  }

  function applyOrderStatus(estado) {
    const normalized = String(estado || 'recebido').toLowerCase();
    const isDelivery = state.deliveryMode === 'entregar' || normalized === 'em_entrega' || normalized === 'entregue';
    dom.pedidoEstado.textContent = normalized.replace(/_/g, ' ').toUpperCase();
    dom.pedidoEstado.className = `status-badge status-${normalized}`;
    dom.pedidoNumero.classList.toggle('is-pronto', normalized === 'pronto' || normalized === 'entregue');

    if (normalized === 'entregue') {
      dom.confirmHint.textContent = 'Pedido entregue! Bom apetite!';
    } else if (normalized === 'em_entrega') {
      dom.confirmHint.textContent = 'Seu pedido saiu para entrega!';
    } else if (normalized === 'pronto') {
      dom.confirmHint.textContent = isDelivery
        ? 'Seu pedido está PRONTO e aguardando o motoboy.'
        : 'Seu pedido está PRONTO! Retire no balcão.';
    } else if (normalized === 'preparando') {
      dom.confirmHint.textContent = 'A cozinha já está preparando o seu pedido.';
    } else {
      dom.confirmHint.textContent = isDelivery
        ? 'Guarde este número e acompanhe a entrega.'
        : 'Guarde este número e acompanhe no painel do balcão.';
    }
  }

  function closeLiveOrderUpdates() {
    if (state.eventSource) {
      state.eventSource.close();
      state.eventSource = null;
    }
  }

  function startLiveOrderUpdates(orderId) {
    closeLiveOrderUpdates();
    if (typeof EventSource !== 'function') return;

    try {
      const es = new EventSource('/eventos');
      es.onmessage = (event) => {
        try {
          const pedido = JSON.parse(event.data);
          if (pedido && Number(pedido.id) === Number(orderId)) {
            applyOrderStatus(pedido.estado);
          }
        } catch (_err) {
          // Ignora eventos que não sejam JSON de pedido
        }
      };
      state.eventSource = es;
    } catch (_err) {
      // Degrada silenciosamente se SSE não estiver disponível
    }
  }

  function renderConfirmation(pedido, httpStatus) {
    state.confirmedOrderId = pedido.id;

    dom.confirmKicker.textContent =
      httpStatus === 200
        ? 'Pedido Já Registrado (Duplicidade Evitada)'
        : 'Pedido Confirmado';

    dom.pedidoNumero.textContent = formatOrderNumber(pedido.id);
    applyOrderStatus(pedido.estado);

    dom.pedidoItens.innerHTML = '';
    const itens = Array.isArray(pedido.itens) ? pedido.itens : [];
    for (const item of itens) {
      const li = document.createElement('li');
      li.className = 'confirm-item';

      const title = document.createElement('span');
      title.className = 'confirm-item-title';
      title.textContent = `${item.qtd}x ${item.nome}`;
      li.appendChild(title);

      if (item.obs && String(item.obs).trim() !== '') {
        const obsBadge = document.createElement('span');
        obsBadge.className = 'confirm-item-obs';
        obsBadge.textContent = `OBS: ${item.obs}`;
        li.appendChild(obsBadge);
      }

      dom.pedidoItens.appendChild(li);
    }

    dom.confirmMeta.textContent = `Chave: ${pedido.chave_toque || state.chaveToque}`;
    dom.menuView.hidden = true;
    dom.confirmacaoView.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    startLiveOrderUpdates(pedido.id);
  }

  async function submitOrder() {
    if (state.isSubmitting) return;

    clearError();
    const itens = buildOrderItems();
    if (itens.length === 0) {
      showError('Selecione pelo menos 1 lanche antes de enviar o pedido.');
      return;
    }

    const isDelivery = Boolean(dom.modoEntregar && dom.modoEntregar.checked);
    const endereco = dom.enderecoInput ? dom.enderecoInput.value.trim() : '';
    if (isDelivery && !endereco) {
      if (dom.enderecoInput) {
        dom.enderecoInput.classList.add('is-invalid');
        dom.enderecoInput.focus();
      }
      showError('Informe o endereço de entrega antes de enviar o pedido.');
      return;
    }
    if (dom.enderecoInput) {
      dom.enderecoInput.classList.remove('is-invalid');
    }

    // Reaproveita exatamente a mesma state.chaveToque da tentativa atual
    const payload = {
      itens,
      chave_toque: state.chaveToque
    };
    if (isDelivery) {
      payload.endereco = endereco;
    }

    state.isSubmitting = true;
    dom.btnPedir.disabled = true;
    dom.btnPedir.textContent = 'Enviando pedido...';

    try {
      const response = await fetch('/pedidos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      let body = null;
      try {
        body = await response.json();
      } catch (_parseErr) {
        body = null;
      }

      if (response.status === 201 || response.status === 200) {
        if (!body || typeof body.id === 'undefined') {
          showError('Resposta inesperada do servidor ao confirmar o pedido. Tente novamente.');
          return;
        }
        renderConfirmation(body, response.status);
        return;
      }

      if (response.status === 400) {
        const msg =
          (body && (body.error || body.message)) ||
          'Não foi possível validar os dados do pedido (erro 400).';
        showError(msg);
        return;
      }

      const fallbackMsg =
        (body && (body.error || body.message)) ||
        `Erro ao enviar pedido (HTTP ${response.status}). Toque em "Pedir" para tentar novamente.`;
      showError(fallbackMsg);
    } catch (_networkErr) {
      showError(
        'Sem conexão com o servidor. Toque em "Pedir" novamente — seu pedido não será duplicado.'
      );
    } finally {
      state.isSubmitting = false;
      dom.btnPedir.disabled = false;
      dom.btnPedir.textContent = 'Pedir';
    }
  }

  function startNewOrder() {
    closeLiveOrderUpdates();
    state.confirmedOrderId = null;
    state.endereco = '';
    if (dom.enderecoInput) {
      dom.enderecoInput.value = '';
    }
    setDeliveryMode('retirar');

    for (const item of MENU) {
      state.quantities.set(item.id, 0);
      state.itemObs.set(item.id, '');
      const obsInput = document.getElementById(`obs-${item.id}`);
      if (obsInput) obsInput.value = '';
    }

    state.generalObs = '';
    dom.obsGeral.value = '';
    clearError();

    // Nova chave_toque gerada SOMENTE quando o cliente inicia explicitamente um novo pedido
    state.chaveToque = generateUUID();

    dom.confirmacaoView.hidden = true;
    dom.menuView.hidden = false;
    updateSummary();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (dom.modoRetirar) {
    dom.modoRetirar.addEventListener('change', () => {
      if (dom.modoRetirar.checked) {
        setDeliveryMode('retirar');
      }
    });
  }

  if (dom.modoEntregar) {
    dom.modoEntregar.addEventListener('change', () => {
      if (dom.modoEntregar.checked) {
        setDeliveryMode('entregar');
        if (dom.enderecoInput) dom.enderecoInput.focus();
      }
    });
  }

  if (dom.enderecoInput) {
    dom.enderecoInput.addEventListener('input', (event) => {
      state.endereco = event.target.value;
      if (event.target.value.trim()) {
        dom.enderecoInput.classList.remove('is-invalid');
      }
    });
  }

  setDeliveryMode('retirar');

  dom.obsGeral.addEventListener('input', (event) => {
    state.generalObs = event.target.value;
  });

  dom.btnPedir.addEventListener('click', submitOrder);
  dom.btnNovoPedido.addEventListener('click', startNewOrder);
  window.addEventListener('beforeunload', closeLiveOrderUpdates);

  renderMenu();
})();
