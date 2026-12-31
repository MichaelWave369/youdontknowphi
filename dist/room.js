// Game room extensions. The classic engine remains the single scoring authority.
(() => {
  'use strict';
  const phi = window.PhiTrivia;
  const {engine,bank,packs,validateBank} = phi;
  const roles = ['human','sim','agent'];
  const need = (v,msg) => { if (!v) throw new Error(msg); };
  const trimmed = (v,n,label) => {
    need(typeof v === 'string' && v.trim() && v.trim().length <= n, label+' needs 1–'+n+' characters.');
    return v.trim();
  };
  // Only whitelisted fields enter the catalog. No user-provided HTML, scripts or source URLs.
  function validatePack(input) {
    need(input && typeof input === 'object', 'Choose a question pack in JSON format.');
    const name = trimmed(input.name,56,'Pack name');
    const description = input.description ? trimmed(input.description,110,'Description') : 'Custom trivia';
    need(Array.isArray(input.questions) && input.questions.length >= 4 && input.questions.length <= 150,
      'A pack needs 4–150 questions in its questions array.');
    const seen = new Set();
    const questions = input.questions.map((item,i) => {
      const label = 'Question '+(i+1);
      const prompt = trimmed(item?.question,300,label);
      need(!seen.has(prompt.toLowerCase()),label+' is a duplicate.');
      seen.add(prompt.toLowerCase());
      need(Array.isArray(item.choices) && item.choices.length===4,label+' needs four choices.');
      const choices = item.choices.map(x=>trimmed(x,110,label+' choice'));
      need(new Set(choices.map(x=>x.toLowerCase())).size===4,label+' needs four different choices.');
      const answer = trimmed(item.answer,110,label+' answer');
      need(choices.includes(answer),label+' needs an answer matching one of the choices exactly.');
      const explanation = item.explanation ? trimmed(item.explanation,400,label+' explanation') : '';
      const category = item.category ? trimmed(item.category,56,label+' category') : name;
      return {question:prompt, choices, answer, category, explanation};
    });
    return {name, description, questions};
  }
  function catalog(custom) {
    return packs.map((p,i)=>({...p, art:i})).concat(custom.map(({id,pack:p})=>({
      id,name:p.name,count:p.questions.length,description:p.description,custom:true,art:7
    })));
  }
  function pool(pack,custom) {
    if (pack==='all') return bank;
    const builtIn = bank.filter(q=>q.pack===pack);
    if (builtIn.length) return builtIn;
    const item = custom.find(c=>c.id===pack);
    need(item, 'This pack is missing. Choose another one.');
    return validatePack(item.pack).questions.map((q,i)=>({
      id:pack+'-'+i,pack,era:'custom',category:q.category,prompt:q.question,answer:q.answer,
      choices:q.choices,fact:q.explanation||'The answer is '+q.answer+'.',source:['Custom pack',null]
    }));
  }
  function shuffle(a,rng) {
    const out = a.slice();
    for (let i=out.length-1;i>0;i--) {
      const j = Math.floor(rng()*(i+1));
      [out[i],out[j]] = [out[j],out[i]];
    }
    return out;
  }
  const capacity = (count,players) => Math.min(12, Math.floor(count/players));
  function create(config, custom=[], avoid=[], rng=Math.random) {
    const {players,pack,rounds,seconds} = config;
    need(Array.isArray(players) && players.length>=1 && players.length<=6, 'Choose up to six players.');
    const seats = players.map(p=>{
      need(roles.includes(p.role), 'Choose a player type.');
      need(Number.isInteger(p.avatar) && p.avatar>=0 && p.avatar<6, 'Choose a portrait.');
      return {name:trimmed(p.name,24,'Player name'), role:p.role, avatar:p.avatar,score:0,used:false,correct:0};
    });
    need(new Set(seats.map(p=>p.name.toLowerCase())).size===seats.length,'Give each player a different name.');
    const all = pool(pack,custom);
    const size = players.length*rounds;
    need([0,20,35].includes(seconds),'Choose a timer.');
    need(Number.isInteger(rounds) && rounds>=2 && rounds<=capacity(all.length,players.length),
      'Pick a longer pack for this many players or remove a seat. Each seat needs at least two questions.');
    let deck;
    // Prefer unseen questions on rematches. Balance each seat's eras in the original mix.
    const last = new Set(avoid);
    const shuffled = shuffle(all,rng).sort((a,b)=>Number(last.has(a.id))-Number(last.has(b.id)));
    if (pack==='original') {
      const family = config.mode==='mom' && seats.length===2 && rounds===6;
      const eras = family ? ['classic','digital'] : ['general','digital','classic'];
      const order = (i) => family ? ['classic','digital','digital','classic'][i%4] :
        eras[(Math.floor(i/seats.length)+i%seats.length)%3];
      deck = Array.from({length:size},(_,i)=>{
        const idx = shuffled.findIndex(q=>q.era===order(i));
        return shuffled.splice(Math.max(0,idx),1)[0];
      });
    } else deck = shuffled.slice(0,size);
    deck = deck.map(q=>({...q,choices:shuffle(q.choices,rng)}));
    validateBank(deck);
    return {mode:config.mode||'room',pack,seconds,rounds,deck,players:seats,index:0,phase:'question',wager:false,history:[]};
  }
  const who = s => s.players[engine.player(s)];
  function turn(s) {
    if (!s) return {phase:'lobby'};
    if (s.phase==='complete') return {phase:'complete',scores:s.players.map(p=>({name:p.name,score:p.score}))};
    const p=who(s);
    const out={phase:s.phase,player:p.name,role:p.role,round:1+Math.floor(s.index/s.players.length),rounds:s.rounds};
    if (s.phase!=='question' || p.role!=='agent') return out;
    const q=s.deck[s.index];
    return {...out,turnId:s.turnId,question:q.prompt,choices:q.choices.slice(),
      wagerAvailable:!p.used,wager:s.wager,lastCall:engine.final(s),instruction:'Choose A, B, C or D in display order.'};
  }
  function submit(s,request) {
    const current=turn(s);
    need(current.phase==='question' && current.role==='agent','Wait for a connected agent turn.');
    need(current.turnId && request?.turnId===current.turnId,'That turn has expired.');
    need(typeof request.choice==='string' && /^[A-D]$/.test(request.choice),'Choose A, B, C or D.');
    const wager=request.wager??s.wager;
    need(typeof wager==='boolean' && (!wager || current.wagerAvailable),'Wager unavailable.');
    if (s.wager!==wager) engine.wager(s);
    return engine.answer(s,'ABCD'.indexOf(request.choice));
  }
  // The simulated opponent uses the key to model fallible play. It does not call a model.
  function simulate(s,rng=Math.random) {
    need(s.phase==='question' && who(s).role==='sim','Wait for a simulated turn.');
    const q=s.deck[s.index], correct=q.choices.indexOf(q.answer);
    if (!who(s).used && (engine.final(s)||rng()<0.18)) engine.wager(s);
    const chosen=rng()<.70 ? correct : (correct+1+Math.floor(rng()*3))%4;
    return engine.answer(s,chosen);
  }
  phi.room = {create,validatePack,capacity,catalog,turn,submit,simulate,who,roles};
})();
