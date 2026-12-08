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
      result:'cardapio mobile com 14 combos e adicionais',resultEn:'mobile menu with 14 combos and add-ons',
      triage:'Ajudante lista combos e preços',triageEn:'Helper parses combos & prices',
      decision:'Chef aprova UX mobile',decisionEn:'Chef validates mobile UX'},
    {id:'caixa',name:'Caixa',role:'API de pedidos',nameEn:'Cashier',roleEn:'Orders API',
      file:'src/api.js + src/server.js',files:['src/api.js','src/server.js'],
      helper:'Cafu',readDoc:'CONTRATO_PEDIDO.md',readLines:5,
      result:'rotas POST /pedidos e GET /pedidos/:id com cupom',resultEn:'POST /pedidos and GET /pedidos/:id routes with coupons',
      triage:'Ajudante checa rotas POST/GET',triageEn:'Helper checks POST/GET routes',
      decision:'Chef valida regras de negócio',decisionEn:'Chef validates business logic'},
    {id:'arquivista',name:'Arquivista',role:'Banco SQLite e histórico',nameEn:'Archivist',roleEn:'SQLite & history',
      file:'src/db.js + db/schema.sql',files:['src/db.js','db/schema.sql'],
      helper:'Garrincha',readDoc:'CONTRATO_PEDIDO.md',readLines:5,
      result:'tabelas pedidos, itens_pedido e historico_status',resultEn:'pedidos, itens_pedido and historico_status tables',
      triage:'Ajudante valida tabelas e índices',triageEn:'Helper validates tables & indexes',
      decision:'Chef valida ACID e histórico',decisionEn:'Chef validates ACID & history'},
    {id:'chapeiro',name:'Chapeiro',role:'Tela da cozinha',nameEn:'Grill Cook',roleEn:'Kitchen screen',
      file:'public/cozinha.html + public/cozinha.js',files:['public/cozinha.html','public/cozinha.js'],
      helper:'Ronaldinho',readDoc:'src/api.js',readLines:12,
      result:'comandas ao vivo (Na Chapa, Montagem, Pronto)',resultEn:'live tickets (Grill, Assembly, Ready)',
      triage:'Ajudante mapeia eventos de tela',triageEn:'Helper maps screen events',
      decision:'Chef confere renderização em tempo real',decisionEn:'Chef validates real-time rendering'},
    {id:'locutor',name:'Locutor',role:'Painel do balcão',nameEn:'Announcer',roleEn:'Counter display',
      file:'public/balcao.html + public/balcao.js',files:['public/balcao.html','public/balcao.js'],
      helper:'Rivaldo',readDoc:'src/api.js',readLines:9,
      result:'painel de senhas com as últimas 5 chamadas',resultEn:'ticket panel with the last 5 calls',
      triage:'Ajudante extrai fila de senhas',triageEn:'Helper extracts ticket queue',
      decision:'Chef define transição e voz',decisionEn:'Chef tunes transition & audio'},
    {id:'fiscal',name:'Fiscal',role:'Testes, duplicação e rush 20',nameEn:'Inspector',roleEn:'Tests, duplicates & rush 20',
      file:'tests/e2e.test.js + npm run rush',files:['tests/e2e.test.js'],cmd:'npm run rush',
      helper:'Bebeto',readDoc:'CONTRATO_PEDIDO.md',readLines:5,
      result:'22 testes passaram · 20 pedidos simultâneos · 0 duplicidades',resultEn:'22 tests passed · 20 concurrent orders · 0 duplicates',
      triage:'Ajudante roda suite e coleta falhas',triageEn:'Helper runs suite & collects failures',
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
    const who = (role,phase) => role==='chef' ? (en?'[Chef · main]':'[Chef · principal]') : `[${en?'Helper':'Ajudante'} · ${piece.helper}]`;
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
    {key:'fiscal', name:'Hora do rush: 20 pedidos (Fiscal)', nameEn:'Rush hour: 20 orders (Inspector)', type:'review'}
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

  return {limits,seed,setup,plan,race,burgerCase,burgerPieces,terminalLines,routes,gameTasks,game,move,audit};
})();
if(typeof module!=='undefined') module.exports=Overdrive;
