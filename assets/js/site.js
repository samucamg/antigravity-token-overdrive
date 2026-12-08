(() => {
  'use strict';
  const m=Overdrive, $=id=>document.getElementById(id), on=(id,event,fn)=>$(id)&&$(id).addEventListener(event,fn);
  const params=new URLSearchParams(location.search), seed=m.seed(params.get('seed'));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const themes=['orbita','esmeralda','carmesim'];
  const translations=[...document.querySelectorAll('[data-en]')].map(node=>[node,node.textContent.trim()]);
  const descriptions=[...document.querySelectorAll('[data-alt-en]')].map(node=>[node,node.alt]);
  let en=false;
  const tr=(pt,eng)=>en?eng:pt;
  function setTheme(theme,persist) {
    if(!themes.includes(theme)) return;
    document.documentElement.dataset.theme=$('theme').value=theme;
    if(persist) try {localStorage.setItem('overdrive-theme',theme);} catch {/* unavailable */}
  }
  try {setTheme(localStorage.getItem('overdrive-theme'),false);} catch {/* unavailable */}
  on('theme','change',()=>setTheme($('theme').value,true));
  function urlFor(fields,hash) {
    const url=new URL(location.href);
    url.search='';url.hash='';
    for(const [key,value] of Object.entries(fields)) url.searchParams.set(key,String(value));
    if(hash) url.hash=hash;
    return url.href;
  }
  function download(blob,name) {
    const url=URL.createObjectURL(blob), link=document.createElement('a');
    link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function paragraphs(node,lines) {
    node.replaceChildren(...lines.map(text=>{const p=document.createElement('p');p.textContent=text;return p;}));
  }

  // Lab 01 — Replay da Hamburgueria (Chef × Ajudante Invisível)
  let storm=false, timeline, elapsed=0, timer=null, running=false, raceState='ready';
  function raceRender() {
    const status={ready:tr('■ Pronto','■ Ready'),playing:tr('▶ Em reprodução','▶ Playing'),paused:tr('Ⅱ Pausado','Ⅱ Paused'),done:tr('✓ Replay encerrado','✓ Replay finished')};
    $('race-meta').textContent=`${status[raceState]} · ${tr('Semente','Seed')} ${seed} · ${storm?tr('Tempestade 429 ativa','429 storm active'):tr('Cenário normal (6 entregas)','Normal scenario (6 deliverables)')}`;
    $('race-storm').setAttribute('aria-pressed',String(storm));
    timeline.forEach((steps,i)=>{
      const step=steps.findLast(s=>s.at<=elapsed);
      const pieceIdx=step?.pieceIndex ?? 0;
      const piece=m.burgerPieces[pieceIdx] || m.burgerPieces[0];
      const phase=step?.phase;
      const waiting=tr('Aguardando início','Waiting to start');
      const staged=i?tr(`Triagem delegada (${piece.name}): ${piece.triage}`,`Delegated triage (${piece.nameEn}): ${piece.triageEn}`):tr(`Chef lê todos os arquivos de ${piece.name} (${piece.file}).`,`Chef reads all files for ${piece.nameEn} (${piece.file}).`);
      const detail=phase==='decision'?tr(`Confirmação do Chef (${piece.name})`,`Chef validation (${piece.nameEn})`):phase==='read'?tr(`Leitura direta pelo Chef (${piece.name})`,`Direct reading by Chef (${piece.nameEn})`):phase==='triage'?tr(`Triagem do Ajudante (${piece.name})`,`Helper triage (${piece.nameEn})`):waiting;
      const success=step?.final && step.http===200;
      const state=success?tr(`✓ Hamburgueria entregue · 6/6 entregas concluídas · cota preservada`,`✓ Burger shop delivered · 6/6 tasks complete · quota preserved`):step?.final?tr('✕ Cota esgotada (429 final) · todas as rotas falharam','✕ Quota exhausted (final 429) · all routes failed'):step?tr(`○ Em andamento (${pieceIdx+1}/6): ${piece.name}`,`○ In progress (${pieceIdx+1}/6): ${piece.nameEn}`):tr('— Pendente','— Pending');
      const input=phase?(i?(success?tr(`Hamburgueria 100% pronta! Cardápio, Caixa, SQLite, Cozinha, Balcão e Fiscal aprovados.`,'Burger shop 100% ready! Menu, Cashier, SQLite, Kitchen, Counter & Tests approved.'):staged):staged):'—';
      const pairs=[
        [tr('Etapa atual','Current stage'),detail],
        [tr('Personagem / Arquivo','Role / Target file'),`${piece.name} · ${piece.file}`],
        [tr('Entrada e triagem','Input & triage'),input],
        ['HTTP',step?.http===429?'✕ 429':step?.http===200?'✓ 200':'—'],
        [tr('Chamadas ao Chef','Calls to Chef'),step?.main??0],
        [tr('Status final','Final status'),state]
      ];
      const dl=document.createElement('dl');
      for(const [label,value] of pairs) {
        const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
        row.className='metric';dt.textContent=label;dd.textContent=value;row.append(dt,dd);dl.append(row);
      }
      $(i?'race-b':'race-a').replaceChildren(dl);
    });
  }
  function clearRace() {clearTimeout(timer);timer=null;running=false;}
  function resetRace() {clearRace();timeline=m.race(seed,storm);elapsed=0;raceState='ready';raceRender();}
  function nextFrame() {
    const next=Math.min(...timeline.flat().map(s=>s.at).filter(at=>at>elapsed));
    if(!Number.isFinite(next)) {clearRace();raceState='done';raceRender();return;}
    timer=setTimeout(()=>{elapsed=next; raceRender();nextFrame();},next-elapsed);
  }
  function playRace() {
    if(running) return;
    if(raceState==='done') resetRace();
    if(motion.matches) {elapsed=Infinity;raceState='done';raceRender();return;}
    running=true;raceState='playing';raceRender();nextFrame();
  }
  on('race-play','click',playRace);
  on('race-pause','click',()=>{if(running){clearRace();raceState='paused';raceRender();}});
  on('race-reset','click',resetRace);
  on('race-storm','click',()=>{storm=!storm;resetRace();playRace();});
  $('corrida').querySelectorAll('article > div').forEach(node=>node.setAttribute('aria-live','polite'));
  resetRace();

  // Lab 02 — Planner & Meu Setup (Permalink independente)
  const keys=Object.keys(m.limits), form=$('plan-form');
  let saved=null;
  for(const [key,value] of Object.entries(m.setup(params))) $(key).value=value;
  function planValues() {return Object.fromEntries(keys.map(key=>[key,$(key).valueAsNumber]));}
  function planRender() {
    if(keys.some(key=>!$(key).validity.valid)) {$('plan-result').textContent=tr('Preencha todos os campos dentro dos limites indicados.','Fill in all fields within the stated limits.');return;}
    const c=planValues(), {triaged,baseline,delegated}=m.plan(c);
    const line=(name,n)=>`${name}: ${n} ${tr('chamadas/dia','calls/day')} — ${n>c.budget?tr('✕ acima do orçamento','✕ over budget'):tr('✓ dentro do orçamento','✓ within budget')}`;
    paragraphs($('plan-result'),[line(tr('Chef faz tudo (lê tudo)','Chef does everything (reads all)'),baseline),line(tr('Com Ajudante invisível','With Invisible Helper'),delegated),`${triaged}/${c.tasks} ${tr('tarefas triadas na janela de trabalho','tasks triaged in the work window')}`,
      tr(`Chamadas ao principal por dia: ${baseline} sem delegação · ${delegated} com delegação · economia de ${baseline-delegated} (${Math.round((baseline-delegated)/baseline*100)}%)`,`Main-model calls per day: ${baseline} without delegation · ${delegated} with delegation · saving ${baseline-delegated} (${Math.round((baseline-delegated)/baseline*100)}%)`)]);
  }
  const pieceIds=m.burgerPieces.map(p=>p.id), pick=v=>v==='chef'?'chef':'ajudante';
  const letter={ajudante:'a',chef:'c'}, fromLetter={a:'ajudante',c:'chef'};
  function matrixParams() {
    const out={};
    document.querySelectorAll('#roles-matrix tbody tr').forEach(row=>{
      out[`m_${row.dataset.piece}`]=['read','impl','rev'].map(ph=>letter[pick(row.querySelector(`[data-phase="${ph}"]`)?.value)]).join('');
    });
    return out;
  }
  function restoreMatrix() {
    let found=false;
    document.querySelectorAll('#roles-matrix tbody tr').forEach(row=>{
      const raw=params.get(`m_${row.dataset.piece}`);
      if(!/^[ac]{3}$/.test(raw||'')) return;
      found=true;
      ['read','impl','rev'].forEach((ph,i)=>{const sel=row.querySelector(`[data-phase="${ph}"]`);if(sel) sel.value=fromLetter[raw[i]];});
    });
    return found;
  }
  const restored=restoreMatrix()||keys.some(key=>params.has(key));
  let flashTimer=null;
  function showSetupLink(animate) {
    const box=$('setup-link'), link=urlFor({...planValues(),...matrixParams()},'planner');
    history.replaceState(null,'',link);
    $('permalink').value=$('open-permalink').href=link;
    box.hidden=false;box.classList.remove('flash');
    if(animate && !motion.matches) {void box.offsetWidth;box.classList.add('flash');clearTimeout(flashTimer);flashTimer=setTimeout(()=>box.classList.remove('flash'),1600);}
  }
  function hideSetupLink() {saved=null;$('setup-link').hidden=true;$('setup-link').classList.remove('flash');}
  form.addEventListener('input',()=>{hideSetupLink();planRender();});
  $('roles-matrix').addEventListener('change',()=>{hideSetupLink();if(task) terminalRender(false);});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!form.reportValidity()) return;
    saved=planValues();
    showSetupLink(true);
    $('setup-link').scrollIntoView({block:'nearest',behavior:motion.matches?'auto':'smooth'});
    $('permalink').focus();$('permalink').select();
  });
  on('copy-permalink','click',async()=>{
    const msg=$('setup-msg'),url=$('permalink').value;
    let ok=false;
    try {await navigator.clipboard.writeText(url);ok=true;} catch {
      $('permalink').focus();$('permalink').select();
      try {ok=document.execCommand('copy');} catch {/* unavailable */}
    }
    msg.textContent=ok?tr('✓ Link copiado!','✓ Link copied!'):tr('Selecione o link e copie com Ctrl+C.','Select the link and copy it with Ctrl+C.');
    setTimeout(()=>{msg.textContent='';},4500);
  });
  for(const [button,file] of [['gemini','GEMINI.md'],['ignore','.geminiignore']]) {
    on(button,'click',()=>{
      if(!form.reportValidity()) return;
      const c=planValues(),p=m.plan(c);
      const contents=file==='GEMINI.md'?`# ${tr('Meu Setup Customizado — Hamburgueria Antigravity','My Custom Setup — Antigravity Burger Shop')}\n\n# ${tr('Premissas do Visitante','Visitor Assumptions')}\n${tr('Orçamento simulado','Simulated budget')}: ${c.budget} ${tr('chamadas ao principal/dia','main-model calls/day')}.\n${tr('Janela','Window')}: ${c.hours} h · ${tr('Tarefas','Tasks')}: ${c.tasks} · Workers: ${c.workers}.\n\n- ${tr('O Chef (modelo principal) nunca descasca batata: busca e leitura sempre com ajudante leve.','The Chef (main model) never peels potatoes: searching and reading always with helper.')}\n- ${tr('Delegue testes e checagens independentes aos workers antes da decisão.','Delegate independent tests and checks to workers before decision.')}\n- ${tr('Consumo com triagem','Usage with triage')}: ${p.delegated} ${tr('chamadas/dia','calls/day')}.\n`:`# .geminiignore\nnode_modules/\n*.log\n*.db\ndb/*.sqlite\ndist/\ncoverage/\n.env\n.env.*\n`;
      download(new Blob([contents],{type:file==='.geminiignore'?'application/octet-stream':'text/plain;charset=utf-8'}),file);
    });
  }
  planRender();
  if(restored && form.checkValidity()) showSetupLink(false);

  // Lab 03 — Matriz das 6 Peças da Hamburgueria & Subagentes
  function getSubagentsConfig() {
    const matrix = {};
    document.querySelectorAll('#roles-matrix tbody tr').forEach(row => {
      const piece = row.dataset.piece;
      const read = row.querySelector('[data-phase="read"]')?.value || 'ajudante';
      const impl = row.querySelector('[data-phase="impl"]')?.value || 'ajudante';
      const rev = row.querySelector('[data-phase="rev"]')?.value || 'chef';
      matrix[piece] = {read, impl, rev};
    });
    return matrix;
  }

  function generateGeminiRules(matrix) {
    const pieceLabels = {
      garcom: 'Garçom (Cardápio mobile - public/celular.html + public/celular.js)',
      caixa: 'Caixa (API de pedidos - src/api.js + src/server.js)',
      arquivista: 'Arquivista (SQLite - src/db.js + db/schema.sql)',
      chapeiro: 'Chapeiro (Tela da cozinha - public/cozinha.html + public/cozinha.js)',
      locutor: 'Locutor (Painel do balcão - public/balcao.html + public/balcao.js)',
      fiscal: 'Fiscal (Testes e rush 20 - tests/e2e.test.js + npm run rush)'
    };
    let out = `# GEMINI.md — Equipe da Hamburgueria (Chef × Ajudante Invisível)\n\n`;
    out += `## Regra de Ouro\n`;
    out += `- O Chef (modelo principal/Pro) NUNCA descasca batata. Ele decide a arquitetura e aprova a entrega final.\n`;
    out += `- O Ajudante Invisível (flash-lite) lê arquivos, busca referências com ripgrep, roda comandos e tria erros.\n\n`;
    out += `## Matriz de Responsabilidades dos 6 Agentes\n`;
    for(const [p, cfg] of Object.entries(matrix)) {
      const label = pieceLabels[p] || p;
      out += `### ${label}\n`;
      out += `- Leitura/Busca: ${cfg.read === 'ajudante' ? 'Ajudante Invisível (flash-lite)' : 'Chef (Pro)'}\n`;
      out += `- Implementação: ${cfg.impl === 'ajudante' ? 'Ajudante Invisível (flash-lite)' : 'Chef (Pro)'}\n`;
      out += `- Revisão/Validação: ${cfg.rev === 'chef' ? 'Chef (Pro)' : 'Ajudante Invisível (flash-lite)'}\n\n`;
    }
    out += `## Economia de Cota\n`;
    out += `- Nunca envie diretórios inteiros sem pré-busca.\n`;
    out += `- O Ajudante invisível roda testes locais antes de submeter diffs ao Chef.\n`;
    return out;
  }

  function generateClaudeRules(matrix) {
    const pieceLabels = {
      garcom: 'Garçom (Cardápio mobile)',
      caixa: 'Caixa (API de pedidos)',
      arquivista: 'Arquivista (SQLite)',
      chapeiro: 'Chapeiro (Tela cozinha)',
      locutor: 'Locutor (Painel balcão)',
      fiscal: 'Fiscal (Testes e rush 20)'
    };
    let out = `# CLAUDE.md — Equipe da Hamburgueria (Claude Code)\n\n`;
    out += `## Roteamento de Subagentes (Chef × Ajudante)\n`;
    out += `- Camada Leve/Ajudante (Haiku / vero-rapido): Leitura de múltiplos arquivos, busca com ripgrep e triagem de logs.\n`;
    out += `- Camada Principal/Chef (Opus/Sonnet / vero-profundo): Decisões estruturais e aprovação final de PR/arquitetura.\n\n`;
    out += `## Distribuição das 6 Peças da Hamburgueria\n`;
    for(const [p, cfg] of Object.entries(matrix)) {
      const label = pieceLabels[p] || p;
      out += `- **${label}**: Lê com ${cfg.read==='ajudante'?'Ajudante':'Chef'} | Implementa com ${cfg.impl==='ajudante'?'Ajudante':'Chef'} | Revisa com ${cfg.rev==='chef'?'Chef':'Ajudante'}\n`;
    }
    out += `\n## Comandos de Verificação\n`;
    out += `\`\`\`bash\nnpm run rush\nnode --check src/server.js\n\`\`\`\n`;
    return out;
  }

  function setSubagentMsg(text) {
    const node = $('subagent-msg');
    if(!node) return;
    node.textContent = text;
    setTimeout(() => { if(node.textContent === text) node.textContent = ''; }, 4500);
  }

  on('btn-copy-gemini','click',async () => {
    const content = generateGeminiRules(getSubagentsConfig());
    try {
      await navigator.clipboard.writeText(content);
      setSubagentMsg(tr('✓ GEMINI.md copiado com sucesso!','✓ GEMINI.md copied successfully!'));
    } catch {
      setSubagentMsg(tr('Erro ao copiar automaticamente. Baixe o arquivo.','Error copying. Please use download.'));
    }
  });

  on('btn-download-gemini','click',() => {
    const content = generateGeminiRules(getSubagentsConfig());
    download(new Blob([content],{type:'text/markdown;charset=utf-8'}),'GEMINI.md');
    setSubagentMsg(tr('✓ GEMINI.md baixado!','✓ GEMINI.md downloaded!'));
  });

  on('btn-copy-claude','click',async () => {
    const content = generateClaudeRules(getSubagentsConfig());
    try {
      await navigator.clipboard.writeText(content);
      setSubagentMsg(tr('✓ CLAUDE.md copiado com sucesso!','✓ CLAUDE.md copied successfully!'));
    } catch {
      setSubagentMsg(tr('Erro ao copiar automaticamente. Baixe o arquivo.','Error copying. Please use download.'));
    }
  });

  on('btn-download-claude','click',() => {
    const content = generateClaudeRules(getSubagentsConfig());
    download(new Blob([content],{type:'text/markdown;charset=utf-8'}),'CLAUDE.md');
    setSubagentMsg(tr('✓ CLAUDE.md baixado!','✓ CLAUDE.md downloaded!'));
  });

  on('btn-download-ignore-sub','click',() => {
    const content = `# .geminiignore — Exclusões da Hamburgueria\nnode_modules/\n*.log\n*.db\ndb/*.sqlite\ndist/\ncoverage/\n.env\n.env.*\n`;
    download(new Blob([content],{type:'application/octet-stream'}),'.geminiignore');
    setSubagentMsg(tr('✓ .geminiignore baixado!','✓ .geminiignore downloaded!'));
  });

  // Terminal simulado dos 6 agentes (linhas aparecem em sequência, seguindo a matriz de papéis)
  let task=null, terminalTimer=null;
  function terminalRender(animate) {
    clearTimeout(terminalTimer);if(!task) return;
    const terminal=$('terminal'),piece=m.burgerPieces.find(p=>p.id===task);
    const lines=m.terminalLines(piece,getSubagentsConfig()[task]||{read:'ajudante',impl:'ajudante',rev:'chef'},en);
    terminal.classList.remove('terminal-run');
    if(!animate || motion.matches) {terminal.textContent=lines.join('\n');return;}
    let shown=1;
    terminal.textContent=lines[0];terminal.classList.add('terminal-run');
    const step=()=>{
      terminal.textContent=lines.slice(0,shown+1).join('\n')+(shown+1<lines.length?'\n▌':'');
      shown++;
      if(shown<lines.length) terminalTimer=setTimeout(step,420);
      else terminal.classList.remove('terminal-run');
    };
    terminalTimer=setTimeout(step,300);
  }
  for(const piece of m.burgerPieces) {
    on(`task-${piece.id}`,'click',()=>{task=piece.id;terminalRender(true);});
  }

  // Lab 04 — Desafio 429 da Hamburgueria
  let game=m.game(seed);
  $('seed-link').href=urlFor({seed},'desafio');
  const cleanWin=()=>game.index===game.queue.length && game.failures===0;
  const headline=()=>cleanWin()?tr('Hamburgueria entregue sem nenhum 429!','Burger shop delivered with zero 429!'):game.index===game.queue.length?tr('Hamburgueria entregue com estresse de cota (429)','Burger shop delivered with quota stress (429)'):tr('Cota esgotada antes de abrir as portas','Quota exhausted before shop opened');
  function gameRender() {
    const last={
      start:tr('■ Escolha uma rota para o agente atual','■ Choose a route for the current agent'),
      wait:tr('↻ Espera registrada (+2 de cota, +60 min)','↻ Wait recorded (+2 quota, +60 min)'),
      rate:tr('✕ HTTP 429 — Cota insuficiente para o Chef!','✕ HTTP 429 — Insufficient quota for Chef!'),
      quality:tr('! Ajudante leve não pode decidir arquitetura sozinho! Use o Chef.','! Lightweight helper cannot decide architecture alone! Use Chef.'),
      ok:tr('✓ Peça da hamburgueria concluída com sucesso!','✓ Burger deliverable completed successfully!'),
      time:tr('✕ Tempo esgotado (máximo de 8 horas excedido)','✕ Out of time (8 hours exceeded)')
    };
    paragraphs($('game-state'),[`${tr('Semente','Seed')} ${seed} · ${game.minute}/480 min · ${tr('Cota','Quota')} ${game.quota}/6 · HTTP 429: ${game.failures}`,last[game.last],...(game.done?[headline()]:[])]);
    const list=document.createElement('ol');
    game.queue.forEach((key,i)=>{
      const tObj = m.gameTasks.find(t=>t.key===key) || {name:key,nameEn:key};
      const title = en ? tObj.nameEn : tObj.name;
      const li=document.createElement('li');
      li.textContent=`${title} — ${i<game.index?tr('✓ concluída','✓ done'):i===game.index&&!game.done?tr('→ em produção','→ in production'):tr('○ na fila','○ queued')}`;
      if(i===game.index&&!game.done) li.setAttribute('aria-current','step');
      list.append(li);
    });
    $('game-queue').replaceChildren(list);
    for(const route of Object.keys(m.routes)) $(`route-${route}`).disabled=game.done;
    $('game-card').disabled=!game.done;
  }
  for(const route of Object.keys(m.routes)) on(`route-${route}`,'click',()=>{game=m.move(game,route);gameRender();if(game.done) $('game-card').focus();});
  on('game-reset','click',()=>{game=m.game(seed);gameRender();});
  on('game-card','click',()=>{
    if(!game.done) return;
    const canvas=document.createElement('canvas'); canvas.width=960;canvas.height=490;
    const ctx=canvas.getContext('2d');if(!ctx) return;
    const style=getComputedStyle(document.documentElement), color=name=>style.getPropertyValue(name).trim();
    ctx.fillStyle=color('--base');ctx.fillRect(0,0,960,490);
    ctx.fillStyle=color('--panel');ctx.fillRect(28,28,904,434);
    ctx.fillStyle=color('--accent');ctx.font='bold 28px monospace';ctx.fillText(tr('DESAFIO HAMBURGUERIA · 6 AGENTES','BURGER CHALLENGE · 6 AGENTS'),64,96);
    ctx.fillStyle=color('--ink');ctx.font='bold 42px sans-serif';ctx.fillText(headline(),64,195,830);
    ctx.font='26px sans-serif';ctx.fillText(`${tr('Semente','Seed')}: ${seed}  ·  HTTP 429: ${game.failures}`,64,270);
    ctx.fillText(`${tr('Entregas da Hamburgueria','Burger Tasks')}: ${game.index}/${game.queue.length}  ·  ${game.minute}/480 min`,64,320);
    ctx.fillStyle=color('--dim');ctx.fillText('Samuca Tutoriais / Antigravity Token Overdrive',64,414);
    canvas.toBlob(blob=>{if(blob) download(blob,`hamburgueria-desafio-429-${seed}.png`);},'image/png');
  });
  gameRender();

  // Lab 05 — Auditoria 100% local em memória
  let auditResult=null;
  function auditRender() {
    if(!auditResult) {$('audit-result').textContent='';return;}
    if(auditResult.error) {
      const errors={format:tr('Use as duas seções do exemplo, na ordem indicada.','Use the two example sections in the stated order.'),json:tr('O JSON da segunda seção é inválido.','The JSON in the second section is invalid.'),servers:tr('Inclua um objeto mcpServers no JSON.','Include an mcpServers object in your JSON.'),size:tr('O texto é grande demais para esta demonstração.','The text is too large for this demo.')};
      $('audit-result').textContent=`✕ ${errors[auditResult.error]??tr('Não foi possível analisar a entrada.','Could not analyze the input.')}`;return;
    }
    const {files,lines,bytes,servers,rules,tokens,secrets}=auditResult;
    paragraphs($('audit-result'),[
      tr(`Arquivos declarados: ${files} · Linhas: ${lines} · Bytes UTF-8: ${bytes}`,`Declared files: ${files} · Lines: ${lines} · UTF-8 bytes: ${bytes}`),
      tr(`Servidores MCP da equipe: ${servers} · Regras da hamburgueria: ${rules}`,`Team MCP servers: ${servers} · Burger rules: ${rules}`),
      tr(`Estimativa: ≈ ${tokens} tokens (bytes ÷ 4, arredondado para cima; processamento estritamente local em memória).`,`Estimate: ≈ ${tokens} tokens (bytes ÷ 4, rounded up; strictly local in-memory processing).`),
      ...(secrets.length?secrets.map(n=>tr(`segredo detectado na linha ${n} (mascarado)`,`secret detected on line ${n} (masked)`)):[tr('✓ Nenhum padrão conhecido de segredo encontrado na equipe.','✓ No known secret pattern found in the team config.')])
    ]);
  }
  on('audit-run','click',()=>{try {auditResult=m.audit($('audit-text').value);} catch(error) {auditResult={error:error.message};}auditRender();});
  on('audit-clear','click',()=>{$('audit-text').value='';auditResult=null;auditRender();$('audit-text').focus();});
  on('audit-text','input',()=>{auditResult=null;auditRender();});
  addEventListener('pagehide',()=>{$('audit-text').value=$('audit-text').defaultValue;auditResult=null;auditRender();});

  // Lab 06 — Seleção, Revanche 28 Reservas & O VAR das IAs
  let activeScheme='titulares';
  function squadRender() {
    if(!$('squad-result')) return;
    const club=$('squad-club')?.value||'omniroute';
    const sim=m.simulateSquad({scheme:activeScheme,club});
    for(const key of ['titulares','revanche28','selecao_ideal']) {
      const btn=$(`scheme-${key}`);
      if(btn) btn.classList.toggle('primary', key===activeScheme);
    }
    const bar=$('squad-quota-bar');
    if(bar) bar.style.width=`${sim.remaining}%`;
    const lines=[
      `${tr(sim.scheme.title,sim.scheme.titleEn)} · ${tr('Clube','Club')}: ${tr(sim.club.label,sim.club.labelEn)}`,
      tr(`Cota inicial: ${sim.scheme.start}% · Gasto simulado: -${sim.cost} pts · Cota restante: ${sim.remaining}%`,
         `Starting quota: ${sim.scheme.start}% · Simulated spend: -${sim.cost} pts · Remaining quota: ${sim.remaining}%`),
      tr(sim.scheme.lineup,sim.scheme.lineupEn),
      tr(sim.scheme.summary,sim.scheme.summaryEn),
      tr(sim.scheme.lesson,sim.scheme.lessonEn),
      tr(sim.club.note,sim.club.noteEn)
    ];
    if(sim.scheme.bug) lines.push(tr(sim.scheme.bug,sim.scheme.bugEn));
    paragraphs($('squad-result'),lines);
    if(sim.scheme.bug && $('squad-result').lastElementChild) {
      $('squad-result').lastElementChild.classList.add('bug-callout');
    }
  }
  for(const key of ['titulares','revanche28','selecao_ideal']) {
    on(`scheme-${key}`,'click',()=>{activeScheme=key;squadRender();});
  }
  on('squad-club','change',squadRender);

  function varRender() {
    if(!$('var-terminal')) return;
    const mode=$('var-mode')?.value||'por_compra';
    const res=m.simulateVarTap(mode);
    $('var-terminal').textContent=[
      `$ [${tr('Teste dos 3 toques < 300ms','3-tap test < 300ms')}] -> ${tr('pedidos criados','orders created')}: ${res.ordersCreated}`,
      ...res.events,
      '',
      tr(res.verdict,res.verdictEn)
    ].join('\n');
  }
  on('var-mode','change',varRender);
  on('var-tap-btn','click',varRender);
  on('btn-copy-squad','click',async()=>{
    const club=$('squad-club')?.value||'omniroute';
    const sim=m.simulateSquad({scheme:activeScheme,club});
    const text=[
      `# GEMINI.md — ${tr(sim.scheme.title,sim.scheme.titleEn)}`,
      `# ${tr('Clube / Roteamento','Club / Routing')}: ${tr(sim.club.label,sim.club.labelEn)}`,
      `- ${tr('Escalação','Lineup')}: ${tr(sim.scheme.lineup,sim.scheme.lineupEn)}`,
      `- ${tr('Regra de Ouro','Golden Rule')}: ${tr('Reserva é pra trabalho braçal grande, não pra cada vírgula.','Use reserves for large mechanical chunks, not every comma.')}`,
      `- ${tr('Idempotência','Idempotency')}: ${tr('chave_toque gerada por tentativa de compra, nunca por clique.','chave_toque generated per purchase attempt, never per click.')}`
    ].join('\n');
    const msg=$('squad-msg');
    try {
      await navigator.clipboard.writeText(text);
      if(msg) msg.textContent=tr('✓ Escalação copiada!','✓ Lineup copied!');
    } catch {
      if(msg) msg.textContent=tr('Copie manualmente da seção 03/templates.','Copy manually from section 03/templates.');
    }
    setTimeout(()=>{if(msg) msg.textContent='';},4500);
  });
  squadRender();
  varRender();

  on('language','change',()=>{
    en=$('language').value==='en';document.documentElement.lang=en?'en':'pt-BR';
    for(const [node,pt] of translations) node.textContent=tr(pt,node.dataset.en);
    for(const [node,pt] of descriptions) node.alt=tr(pt,node.dataset.altEn);
    raceRender();planRender();terminalRender(false);gameRender();auditRender();squadRender();varRender();
  });

  // ?preset=video abre direto no desafio dos 6 agentes
  if(params.get('preset')==='video') {
    $('race-title').focus({preventScroll:true});
    $('corrida').scrollIntoView();
    playRace();
  }
})();
