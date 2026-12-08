/* Pure simulation and parsing functions; no I/O. */
const Overdrive = (() => {
  'use strict';
  const limits = {budget:[1,10000,24],hours:[1,24,8],tasks:[1,1000,18],workers:[1,6,3]};
  const integer = (raw,min,max,fallback) => {
    const text = String(raw);
    const value = Number(text);
    return /^\d+$/.test(text) && Number.isSafeInteger(value) && value>=min && value<=max ? value : fallback;
  };
  const seed = raw => integer(raw,0,4294967295,429);
  const setup = params => Object.fromEntries(Object.entries(limits).map(([key,bounds])=>[key,integer(params.get(key),...bounds)]));
  const plan = ({hours,tasks,workers}) => {
    const triaged = Math.min(tasks,4*hours*workers);
    return {triaged,baseline:2*tasks,delegated:2*tasks-triaged};
  };

  // Small reproducible PRNG; simulation only.
  function random(initial) {
    let state = initial >>> 0;
    return range => {
      state = (Math.imul(state,1664525)+1013904223) >>> 0;
      return Math.floor(state/4294967296*range);
    };
  }

  // 6 entregas da Hamburgueria
  const burgerPieces = [
    {id:'garcom',name:'Garçom',role:'Cardápio no celular',nameEn:'Waiter',roleEn:'Mobile menu',
      file:'public/celular.html + public/celular.js',files:['public/celular.html','public/celular.js'],
      helper:'Romário',readDoc:'CONTRATO_PEDIDO.md',readLines:5,
      result:'cardápio mobile com entrega + chave_toque por tentativa',resultEn:'mobile menu with delivery + per-attempt chave_toque',
      triage:'Ajudante lista combos e preços',triageEn:'Helper parses combos & prices',
      decision:'Chef aprova UX mobile',decisionEn:'Chef validates mobile UX'},
    {id:'caixa',name:'Caixa',role:'API de pedidos',nameEn:'Cashier',roleEn:'Orders API',
      file:'src/api.js + src/server.js',files:['src/api.js','src/server.js'],
      helper:'Cafu',readDoc:'CONTRATO_PEDIDO.md',readLines:5,
      result:'rotas POST /pedidos, PATCH /pedidos/:id e SSE /eventos',resultEn:'POST /pedidos, PATCH /pedidos/:id and /eventos SSE',
      triage:'Ajudante checa rotas POST/GET',triageEn:'Helper checks POST/GET routes',
      decision:'Chef valida regras de negócio',decisionEn:'Chef validates business logic'},
    {id:'arquivista',name:'Arquivista',role:'Banco SQLite e histórico',nameEn:'Archivist',roleEn:'SQLite & history',
      file:'src/db.js + db/schema.sql',files:['src/db.js','db/schema.sql'],
      helper:'Garrincha',readDoc:'CONTRATO_PEDIDO.md',readLines:5,
      result:'tabelas pedidos, historico_estados e UNIQUE(chave_toque)',resultEn:'pedidos, historico_estados and UNIQUE(chave_toque)',
      triage:'Ajudante valida tabelas e índices',triageEn:'Helper validates tables & indexes',
      decision:'Chef valida ACID e histórico',decisionEn:'Chef validates ACID & history'},
    {id:'chapeiro',name:'Chapeiro',role:'Tela da cozinha',nameEn:'Grill Cook',roleEn:'Kitchen screen',
      file:'public/cozinha.html + public/cozinha.js',files:['public/cozinha.html','public/cozinha.js'],
      helper:'Ronaldinho',readDoc:'src/api.js',readLines:12,
      result:'comandas ao vivo + destaque amarelo para "Sem cebola"',resultEn:'live tickets + yellow highlight for "Sem cebola"',
      triage:'Ajudante mapeia eventos de tela',triageEn:'Helper maps screen events',
      decision:'Chef confere renderização em tempo real',decisionEn:'Chef validates real-time rendering'},
    {id:'locutor',name:'Locutor',role:'Painel do balcão',nameEn:'Announcer',roleEn:'Counter display',
      file:'public/balcao.html + public/balcao.js',files:['public/balcao.html','public/balcao.js'],
      helper:'Rivaldo',readDoc:'src/api.js',readLines:9,
      result:'painel PREPARANDO / PRONTO e chamada sonora no balcão',resultEn:'PREPARING / READY board and audio counter calls',
      triage:'Ajudante extrai fila de senhas',triageEn:'Helper extracts ticket queue',
      decision:'Chef define transição e voz',decisionEn:'Chef tunes transition & audio'},
    {id:'fiscal',name:'Fiscal',role:'Testes, duplicação e rush 22',nameEn:'Inspector',roleEn:'Tests, duplicates & rush 22',
      file:'tests/e2e.test.js + tests/entrega.test.js',files:['tests/e2e.test.js','tests/entrega.test.js'],cmd:'npm test',
      helper:'Bebeto',readDoc:'CONTRATO_PEDIDO.md',readLines:5,
      result:'9/9 testes passaram · 22 pedidos no rush · 0 duplicidades',resultEn:'9/9 tests passed · 22 rush orders · 0 duplicates',
      triage:'Ajudante roda suíte e coleta falhas',triageEn:'Helper runs suite & collects failures',
      decision:'Chef assina aprovação final',decisionEn:'Chef signs off final delivery'}
  ];

  function race(initial,storm) {
    const next = random(initial);
    return [false,true].map(delegated => {
      let at=0, main=0;
      const steps=[];
      const add = (phase,pieceIndex,attempt,http,final=false) => {
        at += (delegated ? 380 : 540)+next(220);
        steps.push({at,phase,pieceIndex,attempt,http,main,final});
      };
      if (delegated) {
        burgerPieces.forEach((p, idx) => {
          add('triage', idx, 0, null, false);
        });
        burgerPieces.forEach((p, idx) => {
          main++;
          const isLast = idx === burgerPieces.length - 1;
          const http = storm ? 429 : 200;
          add('decision', idx, 1, http, isLast);
        });
      } else {
        burgerPieces.forEach((p, idx) => {
          main++;
          add('read', idx, 0, null, false);
          for (let n=1; n<=(storm?2:1); n++) {
            main++;
            const http = storm || n===2 ? 429 : (n===1 && !storm ? 200 : 429);
            const isLast = idx === burgerPieces.length - 1 && (n===(storm?2:1));
            add('decision', idx, n, http, isLast);
          }
        });
      }
      return steps;
    });
  }

  const burgerCase = {
    title: '6 agentes constroem uma hamburgueria completa',
    titleEn: '6 agents build a complete burger shop',
    pieces: burgerPieces
  };

  // Saída simulada coerente com a matriz de papéis (read/impl/rev: 'ajudante' | 'chef').
  function terminalLines(piece,cfg,en) {
    const who = (role) => role==='chef' ? (en?'[Chef · main]':'[Chef · principal]') : `[${en?'Helper':'Ajudante'} · ${piece.helper}]`;
    const name = en ? piece.nameEn : piece.name, files = piece.files.join(' + ');
    const calls = ['read','impl','rev'].filter(k=>cfg[k]==='chef').length;
    const out = [`$ [${name}] ${piece.file}`];
    out.push(`${who(cfg.read)} ${en?'reading':'lendo'} ${piece.readDoc} ... ${piece.readLines} ${en?'lines returned':'linhas devolvidas'}`);
    out.push(`${who(cfg.impl)} ${en?'writing':'escrevendo'} ${files} ... ${en?'done':'ok'}`);
    if(piece.cmd) out.push(`${who(cfg.impl)} ${en?'running':'rodando'} ${piece.cmd} ... ${en?piece.resultEn:piece.result}`);
    else out.push(`${who(cfg.impl)} ${en?'output':'saída'}: ${en?piece.resultEn:piece.result}`);
    out.push(cfg.rev==='chef' ? `${who('chef')} ${en?'reviewed and approved':'revisou e aprovou'}` : `${who('ajudante')} ${en?'reviewed and approved (no Chef call)':'revisou e aprovou (sem chamada ao Chef)'}`);
    out.push(en?`Main-model calls: ${calls} of 3 phases · Status: DONE`:`Chamadas ao principal: ${calls} de 3 fases · Status: CONCLUÍDO`);
    return out;
  }

  const routes = {main:{minutes:45,cost:3},fast:{minutes:25,cost:1},review:{minutes:60,cost:2},wait:{minutes:60,cost:0}};

  const gameTasks = [
    {key:'garcom', name:'Cardápio mobile (Garçom)', nameEn:'Mobile menu (Waiter)', type:'triage'},
    {key:'caixa', name:'API de pedidos (Caixa)', nameEn:'Orders API (Cashier)', type:'design'},
    {key:'arquivista', name:'SQLite & schema (Arquivista)', nameEn:'SQLite & schema (Archivist)', type:'design'},
    {key:'chapeiro', name:'Tela da cozinha (Chapeiro)', nameEn:'Kitchen screen (Grill Cook)', type:'triage'},
    {key:'locutor', name:'Painel de senhas (Locutor)', nameEn:'Counter display (Announcer)', type:'triage'},
    {key:'fiscal', name:'Hora do rush: 22 pedidos (Fiscal)', nameEn:'Rush hour: 22 orders (Inspector)', type:'review'}
  ];

  function game(initial) {
    const next = random(initial);
    const queue = ['garcom','caixa','arquivista','chapeiro','locutor','fiscal'];
    for(let i=queue.length-1;i>0;i--) {const j=next(i+1); [queue[i],queue[j]]=[queue[j],queue[i]];}
    return {queue,index:0,minute:0,quota:6,failures:0,done:false,last:'start'};
  }

  function move(state,route) {
    if(state.done || !Object.hasOwn(routes,route)) return state;
    const next={...state};
    const {minutes,cost}=routes[route];
    if(next.minute+minutes>480) return {...next,minute:480,done:true,last:'time'};
    next.minute+=minutes;
    if(route==='wait') {next.quota=Math.min(6,next.quota+2);next.last='wait';}
    else if(next.quota<cost) {next.failures++;next.last='rate';}
    else {
      next.quota-=cost;
      const currentTaskKey = next.queue[next.index];
      const taskObj = gameTasks.find(t=>t.key===currentTaskKey);
      if(route==='fast' && taskObj && taskObj.type==='design') {
        next.last='quality';
      } else {
        next.index++;
        next.last='ok';
      }
    }
    next.done=next.index===next.queue.length || next.minute>=480;
    return next;
  }

  // Dados e simulações do vídeo v5 (Lab 06 — Seleção, Revanche 28 Reservas & VAR)
  const videoScoreboard = {
    startQuota: 91,
    round1Cost: 6,
    afterRound1: 85,
    round2Cost: 11,
    finalQuota: 73,
    chefCalls: 3,
    helperCalls: 22,
    rushOrders: 22,
    reservesCount: 28,
    testsPassing: 9
  };

  const squadClubs = {
    omniroute: {label:'OmniRoute (localhost:20128/v1)', labelEn:'OmniRoute (localhost:20128/v1)', note:'Agrega provedores gratuitos + APIs externas no seletor do Antigravity.', noteEn:'Aggregates free providers + external APIs into Antigravity selector.', discount:0},
    deepseek: {label:'DeepSeek API + Web VAR', labelEn:'DeepSeek API + Web VAR', note:'Custo ultrabaixo nos reservas de código e segunda opinião pelo Chat Bridge.', noteEn:'Ultra-low cost for coding reserves and second opinion via Chat Bridge.', discount:1},
    groq: {label:'Groq (Qwen 3.8 27B / GPT-OSS 120B)', labelEn:'Groq (Qwen 3.8 27B / GPT-OSS 120B)', note:'Velocidade extrema para triagem, leitura em lote e testes no terminal.', noteEn:'Extreme speed for triage, batch reads, and terminal tests.', discount:1},
    openrouter: {label:'OpenRouter (Haiku / MiMo / Muse)', labelEn:'OpenRouter (Haiku / MiMo / Muse)', note:'Banco de reservas flexível para assumir automaticamente em caso de HTTP 429.', noteEn:'Flexible reserve bench for automatic HTTP 429 failover.', discount:0},
    aistudio: {label:'Google AI Studio + Cotas Grátis', labelEn:'Google AI Studio + Free Quotas', note:'Combina chaves gratuitas e contas Free antes de gastar a cota PRO.', noteEn:'Combines free API keys and Free accounts before spending PRO quota.', discount:1},
    verohub_pool: {label:'Vero Hub (Pool Multi-Conta + Reservas)', labelEn:'Vero Hub (Multi-Account Pool + Reserves)', note:'Troca de conta aos 85% e substitui quem cair com 429 sem interromper o agente.', noteEn:'Rotates accounts at 85% and swaps 429 players without interrupting thinking.', discount:2}
  };

  const squadSchemes = {
    titulares: {
      id: 'titulares',
      title: 'Rodada 1 · 6 Titulares + Cafu Escondido',
      titleEn: 'Round 1 · 6 Starters + Hidden Wingback Cafu',
      cost: 6,
      start: 91,
      lineup: 'Ataque (#10): Pelé & Tostão (decidem, 3x) · Meio: Kaká, Zico, Rivaldo · Lateral: Cafu (flash-lite escondido, 22x) · Banco: Raí, Gabigol, Falcão, Vini Jr.',
      lineupEn: 'Forwards (#10): Pelé & Tostão (decide only, 3x) · Midfield: Kaká, Zico, Rivaldo · Wingback: Cafu (hidden flash-lite, 22x) · Bench: Raí, Gabigol, Falcão, Vini Jr.',
      summary: 'Placar real: Chef 3 × 22 Ajudante · 6/6 entregas · Rush de 22 pedidos sem duplicar comanda.',
      summaryEn: 'Real score: Chef 3 × 22 Helper · 6/6 deliverables · 22-order rush with zero duplicates.',
      lesson: 'Começou em 91% e caiu apenas 6 pontos (foi para 85%). O ajudante escondido segurou quase todo o trabalho braçal.',
      lessonEn: 'Started at 91% and dropped only 6 points (to 85%). The hidden helper handled nearly all mechanical legwork.',
      bug: ''
    },
    revanche28: {
      id: 'revanche28',
      title: 'Rodada 2 · Revanche Motoboy (28 Reservas até Taffarel)',
      titleEn: 'Round 2 · Delivery Rematch (28 Reserves up to Taffarel)',
      cost: 11,
      start: 85,
      lineup: 'Coordenador chamou 28 reservas (Romário, Cafu, Garrincha, Ronaldinho, Bebeto... até Taffarel) para entrega em domicílio (public/motoboy.html, 8/8 testes).',
      lineupEn: 'Coordinator spawned 28 reserves (Romário, Cafu, Garrincha, Ronaldinho, Bebeto... up to Taffarel) for courier delivery (public/motoboy.html, 8/8 tests).',
      summary: 'Entrega funcionando na Rua dos Craques (em_entrega → entregue), mas custou 11 pontos (85% → 73%).',
      summaryEn: 'Delivery worked on Rua dos Craques (em_entrega → entregue), but cost 11 quota points (85% → 73%).',
      lesson: 'Lição real do vídeo: chamar 28 reservas cansa o técnico explicando a jogada para cada um. Reserva é pra trabalho braçal grande, não pra cada vírgula!',
      lessonEn: 'Real video lesson: spawning 28 reserves tires the coach explaining every play. Use reserves for big mechanical chunks, not every comma!',
      bug: '[Bug cômico gravado] O Locutor ainda anunciou "RETIRE AGORA" no balcão para um pedido que ia de motoboy!',
      bugEn: '[Funny bug on video] Counter announcer shouted "PICK UP NOW" for an order meant for motorcycle delivery!'
    },
    selecao_ideal: {
      id: 'selecao_ideal',
      title: 'Seleção Ideal · + Claude Code (9/9) + Codex (0 furos)',
      titleEn: 'Ideal Squad · + Claude Code (9/9) + Codex (0 holes)',
      cost: 4,
      start: 85,
      lineup: 'Reservas apenas em blocos grandes + Claude Code (teste dos 3 toques < 300ms: 9/9) + Codex (auditoria de API: 0 furos) + VAR revisado.',
      lineupEn: 'Reserves only on large decoupled chunks + Claude Code (< 300ms triple-tap test: 9/9) + Codex (API audit: 0 holes) + reviewed VAR.',
      summary: 'Mesma entrega do motoboy + cobertura 9/9 evitando overhead de 28 briefings redundantes.',
      summaryEn: 'Same delivery scope + 9/9 test coverage while avoiding redundant coordinator briefings across 28 micro-agents.',
      lesson: 'Economia estimada de ~7 pontos na revanche frente aos 11 pontos gastos com micro-delegação excessiva.',
      lessonEn: 'Estimated ~7-point saving on the rematch compared to 11 points spent on excessive micro-delegation.',
      bug: 'Locutor corrigido: pedidos com endereco !== null vão direto para /motoboy.html e não disparam "Retire agora".',
      bugEn: 'Announcer fixed: orders with endereco !== null route straight to /motoboy.html without triggering counter pickup.'
    }
  };

  function simulateSquad({scheme='titulares', club='omniroute'}) {
    const base = squadSchemes[scheme] || squadSchemes.titulares;
    const clubInfo = squadClubs[club] || squadClubs.omniroute;
    const effectiveCost = Math.max(2, base.cost - clubInfo.discount);
    const remaining = Math.max(0, base.start - effectiveCost);
    return {
      scheme: base,
      club: clubInfo,
      cost: effectiveCost,
      remaining
    };
  }

  function simulateVarTap(mode) {
    const byClick = mode === 'por_clique';
    if (byClick) {
      return {
        mode,
        ordersCreated: 3,
        events: [
          '0ms  POST /pedidos { chave_toque: "uuid-click-1" } -> 201 Created (#027)',
          '90ms POST /pedidos { chave_toque: "uuid-click-2" } -> 201 Created (#028)',
          '180ms POST /pedidos { chave_toque: "uuid-click-3" } -> 201 Created (#029)'
        ],
        verdict: '✕ 3 pedidos na chapa! O VAR (DeepSeek) sugeriu "chave por clique": se o UUID muda a cada clique, a idempotência falha. Até o VAR precisa de revisão!',
        verdictEn: '✕ 3 duplicate orders! The VAR (DeepSeek) suggested "key per click": if UUID changes per click, idempotency breaks. Even the VAR needs code review!'
      };
    }
    return {
      mode: 'por_compra',
      ordersCreated: 1,
      events: [
        '0ms   POST /pedidos { chave_toque: "uuid-carrinho-027" } -> 201 Created (#027)',
        '90ms  POST /pedidos { chave_toque: "uuid-carrinho-027" } -> 200 OK (retorna #027)',
        '180ms POST /pedidos { chave_toque: "uuid-carrinho-027" } -> 200 OK (retorna #027)'
      ],
      verdict: '✓ 1 único pedido (#027) em < 300ms! Contrato real: chave_toque gerada uma vez por tentativa de compra + índice UNIQUE no SQLite.',
      verdictEn: '✓ Single order (#027) in < 300ms! Real contract: chave_toque generated once per purchase attempt + UNIQUE constraint in SQLite.'
    };
  }

  const record = value => value!==null && typeof value==='object' && !Array.isArray(value);

  function audit(text) {
    const bytes=new TextEncoder().encode(text).length;
    if(bytes>1000000) throw new Error('size');
    const lines=text.replace(/\r\n?/g,'\n').replace(/\n$/,'').split('\n');
    const index=lines.findIndex(line=>line.trim()==='[mcp_config.json]');
    if(lines[0]?.trim()!=='[GEMINI.md]' || index<1) throw new Error('format');
    let config;
    try {config=JSON.parse(lines.slice(index+1).join('\n'));} catch {throw new Error('json');}
    if(!record(config) || !Object.hasOwn(config,'mcpServers') || !record(config.mcpServers)) throw new Error('servers');
    const doc=lines.slice(1,index);
    const keys=/(?:\bsk-[\w-]{8,}|\b(?:gh[pousr]_[\w-]{12,}|github_pat_[\w-]{12,}|AKIA[A-Z\d]{16}|AIza[\w-]{30,})|-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----|\bBearer\s+[\w.-]{8,}|\b(?:[\w.-]*[_-])?(?:api[_-]?key|access[_-]?token|auth[_-]?token|secret|password|token)\s*["']?\s*[:=]\s*["']?[^\s"',}\]]{6,})/i;
    const secrets=lines.flatMap((line,i)=>keys.test(line)?[i+1]:[]);
    return {files:doc.filter(line=>/^\s*file:\s*\S/i.test(line)).length,rules:doc.filter(line=>/^\s*rule:\s*\S/i.test(line)).length,lines:lines.length,bytes,tokens:Math.ceil(bytes/4),servers:Object.keys(config.mcpServers).length,secrets};
  }

  return {limits,seed,setup,plan,race,burgerCase,burgerPieces,terminalLines,routes,gameTasks,game,move,audit,videoScoreboard,squadClubs,squadSchemes,simulateSquad,simulateVarTap};
})();
if(typeof module!=='undefined') module.exports=Overdrive;
