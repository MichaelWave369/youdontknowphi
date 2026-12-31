(() => {
'use strict';
const $ = s=> document.querySelector(s);
const app=$('#app'), modal=$('#modal'), tools=$('#tools'), footer=$('#footer');
const phi=window.PhiTrivia, {engine,host,room}=phi, {who}=room;
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=v=>v.toLocaleString('en-US').replace('-','−');
const delta=v=>(v>0?'+':'')+fmt(v);
const id=()=>crypto.randomUUID?.() || Math.random().toString(36).slice(2)+Date.now().toString(36);
const clone=v=>JSON.parse(JSON.stringify(v));
const button=(act,content,cls='',attrs='')=>`<button type="button" class="${cls}" data-do="${act}" ${attrs}>${content}</button>`;
const tiny=(act,img,label,cls='')=>button(act,icon(img,18),'tiny '+cls,`aria-label="${h(label)}" title="${h(label)}"`);
const roles={human:{title:'Human',symbol:'person'},sim:{title:'AI agent (sim)',symbol:'bot'},agent:{title:'Connected',symbol:'plug'}};
const avatar=(p)=>`<img src="art/seat-${p.avatar}.webp" alt="" class="avatar">`;
const art=p=>`<img class="cover" src="art/pack-${p.art}.webp" alt="">`;
const titles=['Mixed trivia','Retro tech & games','Music & sound','Computers & networking','Space & science','Math & logic','Geography & culture','All 7 house packs'];
const aPlayer=(name,role,avatar)=>({name,role,avatar});
const defaults=()=>({players:[aPlayer('Mikey','human',0),aPlayer('Juno','sim',3)],rounds:6,seconds:0,pack:'original',mode:'room'});
let storageProblem=false;
function get(k,fallback){
  try{return JSON.parse(localStorage.getItem('phi-club-v1-'+k))??fallback}catch{return fallback}
}
function save(k,v){
  try{localStorage.setItem('phi-club-v1-'+k,JSON.stringify(v)); return true}
  catch{storageProblem=true;notify('Storage unavailable or full. Changes will last in this tab only.');return false}
}
let config=get('config',defaults()), custom=get('custom',[]), prefs=get('prefs',{sound:true,voice:false});
let games=get('history',[]), state=get('active',null), quoteIndex=0, toastTimer, audio, timer, due, paused=false;
let draftSeat,seatIndex,draftPack,editingQuestion,editingPack,oldFocus,originalDraft;
const packs=()=>room.catalog(custom);
const selected=()=>packs().find(p=>p.id===config.pack)||packs()[0];
const lastDeck=()=>games.find(g=>g.config.pack===config.pack)?.ids||[];
const maxRounds=()=>room.capacity(selected().count,config.players.length);
const summary=()=>`${config.rounds} rounds · ${config.rounds*config.players.length} questions`;
const jokes=['Knowledge is optional. Humiliation is complimentary.',host.intro,'Two things are certain tonight. One of them is that this coffee is cold.','It’s midnight somewhere. Let’s make some questionable decisions.','Silicon, carbon, whatever. Everybody pays the same cover.','I asked the house band for suspense. They sent me a bill.','The prize is imaginary. The bragging rights are legally binding.'];
const wave=[5,10,16,8,21,13,26,18,8,15,22,11,17,8,4].map((n,i)=>`<i style="height:${n}px;animation-delay:-${i*.21}s"></i>`).join('');
function notify(text){
  const box=$('#toast');box.textContent=text;box.classList.add('visible');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>box.classList.remove('visible'),3600);
}
function sfx(kind){
  if(!prefs.sound) return;
  try{
    audio ??= new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended') audio.resume();
    const osc=audio.createOscillator(), volume=audio.createGain(), t=audio.currentTime;
    const [from,to,duration,level]=({right:[1100,1350,.35,.06],wrong:[165,79,.25,.065],start:[320,790,.16,.05],tap:[460,280,.05,.036]})[kind]||[570,360,.06,.03];
    osc.type=kind==='wrong'?'triangle':'sine';
    osc.frequency.setValueAtTime(from,t);osc.frequency.exponentialRampToValueAtTime(to,t+duration*.35);
    volume.gain.setValueAtTime(0,t);volume.gain.linearRampToValueAtTime(level,t+.008);volume.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(volume); volume.connect(audio.destination);osc.start(t);osc.stop(t+duration);
  }catch{/* Visual feedback is always available. */}
}
const canSpeak=()=>!!window.speechSynthesis && !!window.SpeechSynthesisUtterance;
function say(line){
  if(!canSpeak())return;
  speechSynthesis.cancel();
  if(!prefs.voice||!prefs.sound||!line)return;
  const u=new SpeechSynthesisUtterance(line);u.lang='en-US';u.pitch=.85;u.rate=.98;speechSynthesis.speak(u);
}
function nav(){
  tools.innerHTML=button('sound',icon(prefs.sound?'sound':'mute')+`<span>Sound ${prefs.sound?'on':'off'}</span>`,'navlink',`aria-label="Sound ${prefs.sound?'on':'off'}" aria-pressed="${prefs.sound}"`)+
  button('help',icon('help')+'<span>How to play</span>','navlink','aria-label="How to play"')+
  '<i class="sep"></i>'+tiny('settings','gear','Settings','settings');
}
function radio(line,canChange=false){
  return `<div class="radio">
   <div class="host-id"><b class="onair">ON AIR</b><span class="bars" aria-hidden="true">${wave}</span><b class="speaker">Monday</b></div>
   <p id="quip" aria-live="polite">“${h(line)}”</p>
   ${canChange?tiny('quip','replay','Another line from Monday','moreline'):''}
  </div>`;
}
function lobby(focus){
  state=null;paused=false;stopTime();nav();
  document.body.className='lobby';
  if(!packs().some(p=>p.id===config.pack))config.pack='original';
  const p=selected(), n=config.players.length,max=maxRounds();
  config.rounds=Math.max(2,Math.min(config.rounds,max));
  const nQ=config.rounds*n;
  save('config',config);
  app.innerHTML=`
  <div class="hero">
    <div class="logo">
      <h1><img src="art/title.svg" alt="YOU DON’T KNOW Φ"></h1>
      <div class="club">Monday’s Midnight Quiz Club</div>
    </div>
  </div>
  <div class="panel">
    ${radio(jokes[quoteIndex],true)}
    <div class="options ${n>=4?'many':''}">
      <section class="roster">
        <div class="section-row">
          <h2>${icon('people',24)}Players <small>${n} / 6</small></h2>
          ${button('agents',icon('plug',17)+'Agent setup','link')}
        </div>
        <div class="lineup">${config.players.map((player,i)=>{
          const r=roles[player.role];
          return `<div class="player">
           ${button('seat:'+i,avatar(player)+'<span>'+h(player.name)+'</span>'+icon('edit',15),'pname','aria-label="Edit '+h(player.name)+'"')}
           ${button('seat:'+i,icon(r.symbol,17)+r.title+icon('down',16),'role '+player.role,'aria-label="'+h(player.name)+', '+(player.role==='sim'?'simulated AI agent':r.title)+'. Change player type" title="'+(player.role==='sim'?'Simulated on this device':'Change player type')+'"')}
           ${n>2?tiny('remove:'+i,'x','Remove '+player.name):''}
          </div>`;
        }).join('')}</div>
        ${n<6?button('add',icon('plus',19)+'Add player','add full'):''}
      </section>
      <section class="setup">
        <div class="section-row">
          <h2>${icon('settings',24)}Game setup</h2>
          ${button('packs',icon('cards',18)+'Pack library','link')}
        </div>
        ${button('packs',art(p)+`<div class="grow"><strong>${h(p.name)}</strong><small>${p.count} questions <i>·</i> ${h(p.custom?'Custom pack':titles[p.art])}</small></div>`+icon('down',21),'packchoice full','aria-label="Question pack, '+h(p.name)+'. Choose a pack"')}
        <div class="adjust">
          <div><label for="rounds">Rounds</label>
            <div class="stepper">
             ${button('less',icon('minus',18),'','aria-label="Fewer rounds" '+(config.rounds<=2?'disabled':''))}
             <output id="rounds">${config.rounds}</output>
             ${button('more',icon('plus',18),'','aria-label="More rounds" '+(config.rounds>=max?'disabled':''))}
            </div>
          </div>
          <div><label for="timer">Turn timer</label>
           <div class="select">${icon('clock',18)}<select id="timer">${[0,20,35].map(t=>`<option value="${t}" ${config.seconds===t?'selected':''}>${t?t+' sec':'Off'}</option>`).join('')}</select>${icon('down',17)}</div>
          </div>
        </div>
        ${n>=4?'<div class="many-notes"><h3>House rules</h3><p>Go down the lineup once per round. Each right answer earns 1,000 points. Miss or run out of time and lose 500.</p><p>Each player can double the stakes once. Save it for Last Call to play for four times the points.</p></div>':''}
      </section>
    </div>
    <div class="launch">
      ${max<2?'<p role="alert">This pack is too short. Pick a larger pack or remove a player.</p>':
       `<div class="meta">${icon('local',18)}Local play <i></i> ${nQ} questions <i></i> <span>${icon('spark',17)}Last Call ×2</span></div>`}
      ${button('start',icon('play',23)+'Start the show','gold start',max<2?'disabled':'')}
    </div>
  </div>`;
  footer.innerHTML=`<span>Parallax Game Studios</span><div>${button('history',icon('history',16)+'Game history','footlink')}${button('sources',icon('info',16)+'About & sources','footlink')}</div>`;
  if(focus)document.querySelector(focus)?.focus({preventScroll:true});
}


function show(title,content,large=false){
  if(!modal.open){
    oldFocus=document.activeElement;
    pauseTime();
  }
  modal.className=large?'large':'';
  modal.innerHTML=`<div class="modalhead spread"><h2 id="dialog-title">${h(title)}</h2>${tiny('close','x','Close')}</div><div class="inside">${content}<div class="msg" role="alert"></div></div>`;
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
}
function requestClose(backToPacks=false){
  if(modal.open && $('#write-question') && (draftDirty()||JSON.stringify(draftPack)!==originalDraft||$('#pack-name').value!==draftPack.name)){
    const msg=modal.querySelector('.msg');
    msg.innerHTML='<p>Discard your unsaved pack changes?</p><div class="actions">'+button('abandon', 'Discard changes','plain danger')+button('keep','Keep editing','plain')+'</div>';
    msg.querySelector('[data-do="keep"]').focus();
    return;
  }
  if(backToPacks)return library();
  close();
}
function close(){
  if(modal.open) modal.close();
  if(oldFocus?.isConnected) oldFocus.focus({preventScroll:true});
  resumeTime();
}
modal.addEventListener('cancel',e=>{e.preventDefault();requestClose()});
function issue(msg){
  if(!modal.open) return notify(msg);
  const target=modal.querySelector('.msg');target.textContent=msg;
  target.scrollIntoView({block:'nearest'});
}
function help(){
  show('How to play',`
  <p>Take turns on one screen. Each player gets a different question every round. Highest score wins. Tied players share the win.</p>
  <h3>Take your shot</h3>
  <p>Pick an answer or press <kbd>1</kbd>–<kbd>4</kbd> or <kbd>A</kbd>–<kbd>D</kbd>. A correct answer earns <strong>+1,000</strong>. A miss or a timeout costs <strong>500</strong>. Press Next when the next player is ready.</p>
  <h3>Double or Disgrace</h3>
  <p>Each player may wager once per game. Switch it on before answering to double the gain or loss. You can change your mind until you answer.</p>
  <h3>Last Call</h3>
  <p>Everyone’s final turn is worth double. Use your wager then for <strong>+4,000</strong> or <strong>−2,000</strong>.</p>
  <h3>Playing with agents</h3>
  <p>AI agent seats are simulated locally. For a real agent, choose Connected and copy its question to your chat. Enter its reply here. Connected turns are untimed.</p>
  <p>Timers pause while a dialog is open or the page is hidden. Games and packs are saved in this browser when storage is available.</p>
  <div class="actions">${button('close','Got it','gold')}</div>`);
}
function settings(){
  const presets=state?'':`<h3>Room presets</h3><p class="quiet">Load a lineup and round count. Your pack and timer stay selected.</p>
  ${[['room','Midnight Club','Mikey & Juno · Human vs. simulated agent'],['mom','Mom vs. Mikey','Two humans · Classic and digital with Original Midnight Mix'],['duel','Midnight Duel','Two humans · 6 rounds'],['solo','Solo After Hours','One player · 9 rounds']].map(([key,title,sub])=>button('preset:'+key,`<div class="grow">${title}<small>${sub}</small></div>`,'seatbox')).join('')}`;
  show('Settings',`<h3>Studio sound</h3>
    ${button('sound',icon(prefs.sound?'sound':'mute')+'<div>Sound<small>Game effects and voice</small></div><span class="val">'+(prefs.sound?'On':'Off')+'</span>','toggle','aria-pressed="'+prefs.sound+'"')}
    ${button('voice',icon('mic')+'<div>Monday’s voice<small>'+(canSpeak()?'Read questions and banter with browser speech. Some voices use the network.':'Browser speech is unavailable.')+'</small></div><span class="val">'+(prefs.voice?'On':'Off')+'</span>','toggle','aria-pressed="'+prefs.voice+'" '+(canSpeak()?'':'disabled'))}
    ${presets}
    <h3>Local storage</h3><p>${storageProblem?'Storage is unavailable or full. Changes are temporary.':'Your room settings, custom packs, current show and last 10 games live in this browser. Export your own packs to keep a backup.'}</p>
    <div class="actions">${button('close','Done','gold')}</div>`);
}
function loadPreset(key){
  const preset=defaults();preset.mode=key;
  if(key==='mom')preset.players=[aPlayer('Mom','human',1),aPlayer('Mikey','human',0)];
  if(key==='duel')preset.players=[aPlayer('Player 1','human',0),aPlayer('Player 2','human',1)];
  if(key==='solo'){preset.players=[aPlayer('Mikey','human',0)];preset.rounds=9}
  config={...preset,seconds:config.seconds,pack:config.pack};
  close();lobby();
}
function sources(){
  show('About & sources',`
   <p>YOU DON’T KNOW Φ is a game from <strong>PHI369 Labs / Parallax Game Studios</strong> for the Infinite Home. Your host is Monday. Winnings are entirely imaginary.</p>
   <p>This room uses the <a href="https://github.com/MichaelWave369/youdontknowphi" target="_blank" rel="noopener noreferrer">original game engine and packs</a> by Michael Hughes, under the <a href="LICENSE.txt" target="_blank" rel="noopener">MIT License</a>.</p>
   <h3>Question sources</h3><p>Seven house packs contain 138 questions. Explanations and available reference links appear after you answer. Some links provide background reading. Custom packs are supplied by players.</p>
   <details><summary>Browse references</summary><ul>${Array.from(new Map(phi.bank.map(q=>q.source))).map(([label,url])=>'<li>'+(url?`<a href="${h(url)}" target="_blank" rel="noopener noreferrer">${h(label)}</a>`:h(label))+'</li>').join('')}</ul></details>
   <h3>Credits</h3><p>Set in <a href="fonts/dm-sans-OFL.txt" target="_blank" rel="noopener">DM Sans</a> and <a href="fonts/barlow-condensed-OFL.txt" target="_blank" rel="noopener">Barlow Condensed</a>.</p>`);
}
function agents(){
  show('Agent setup',`
    <p>Choose a seat below or add a player. Humans, simulated opponents and real agents all take turns on this screen.</p>
    ${config.players.map((p,i)=>button('seat:'+i,avatar(p)+'<div class="grow">'+h(p.name)+'<small>'+(p.role==='sim'?'Simulated AI agent':roles[p.role].title)+'</small></div>'+icon('edit',16),'seatbox')).join('')}
    ${config.players.length<6?button('add',icon('plus',18)+'Add player','add full'):''}
    <h3>AI agent · Local simulation</h3>
    <p>The game uses its answer key to simulate a fallible player with a 70% chance of answering correctly. It picks its own wagers. No model is contacted.</p>
    <h3>Connected · Your own agent</h3>
    <p>On its turn, use <strong>Copy question</strong> and paste the prompt into your agent’s chat. Paste its letter back and press <strong>Submit reply</strong>. Add DOUBLE after the letter to use its wager. Connected turns have no countdown.</p>
    <details><summary>Browser agent tools</summary>
     <p>${phi.browserTools===2?'Both browser tools are registered for this page.':'Automatic browser tools are unavailable here. Use Copy question and Submit reply on a connected turn.'}</p>
     <p>In a browser with WebMCP, use <code>phi_get_turn</code> and then <code>phi_submit_answer</code> with the exact turnId, a choice from A to D and an optional wager boolean. The host advances the game after each answer.</p>
     <p>Local adapters can listen for <code>phi-trivia:state</code> and use <code>window.PhiTrivia.getTurn()</code> and <code>window.PhiTrivia.submitAgentAnswer({turnId, choice, wager})</code>. Use trusted adapters only. The local game includes the question bank.</p></details>`);
}
function seat(i){
  seatIndex=i;
  draftSeat=i===config.players.length?aPlayer('', 'human',[0,1,2].find(a=>!config.players.some(p=>p.avatar===a))??i%3):clone(config.players[i]);
  show(i===config.players.length?'Add player':'Edit player',`<form id="seat-form">
    <label for="name">Player name</label>
    <input id="name" type="text" maxlength="24" autocomplete="off" value="${h(draftSeat.name)}" placeholder="Player ${i+1}">
    <div class="field"><div class="label">Player type</div><div id="role-options"></div></div>
    <div class="field"><div class="label">Portrait</div><div id="portraits" class="portrait-row"></div></div>
    <div class="actions">${config.players.length>1&&i<config.players.length?button('remove:'+i,icon('trash',17)+'Remove','plain danger'):''}
     <button type="submit" class="gold">${i===config.players.length?'Add player':'Save player'}</button></div></form>`);
  seatOptions();
  if(!draftSeat.name)$('#name').focus();
}
function seatOptions(){
  $('#role-options').innerHTML=room.roles.map((r,j)=>button('role:'+r,icon(roles[r].symbol,22)+'<div class="grow">'+['Human','AI agent · Simulated','Connected agent'][j]+'<small>'+['Play locally on this device.','Automatic answers and wagers. No model needed.','Copy a question to your AI or use browser tools.'][j]+'</small></div>'+(r===draftSeat.role?icon('check'):''),
   'rolechoice','aria-pressed="'+(r===draftSeat.role)+'"')).join('');
  $('#portraits').innerHTML=Array.from({length:6},(_,i)=>button('avatar:'+i,avatar({avatar:i}),'portrait','aria-label="Portrait '+(i+1)+'" aria-pressed="'+(draftSeat.avatar===i)+'"')).join('');
}
function saveSeat(){
  draftSeat.name=$('#name').value.trim()||(draftSeat.role==='human'?'Player ':'Agent ')+(seatIndex+1);
  if(config.players.some((p,i)=>i!==seatIndex&&p.name.toLowerCase()===draftSeat.name.toLowerCase()))return issue('That name is taken. Give each player a different name.');
  const added=seatIndex===config.players.length;
  config.players[seatIndex]=draftSeat;if(added)config.mode='room';
  close();
  const adjust=config.rounds>maxRounds()&&maxRounds()>=2;
  lobby('[data-do="seat:'+seatIndex+'"]');
  if(adjust)notify('Adjusted to '+config.rounds+' rounds so every question is unique.');
}
function remove(i){
  if(config.players.length<=1||!config.players[i])return;
  config.players.splice(i,1);config.mode='room';
  close();lobby();
}


function library(){
  const card=p=>button('pick:'+p.id,art(p)+'<div class="grow card-title">'+h(p.name)+'<small>'+p.count+' questions · '+h(p.description)+'</small></div>'+(p.id===config.pack?icon('check',19):''),'card '+(p.id===config.pack?'chosen':''),'aria-pressed="'+(p.id===config.pack)+'"');
  show('Pack library',`
    <div class="actions">
     ${button('newpack',icon('plus',18)+'Create pack','plain')}${button('import',icon('file',17)+'Import JSON','plain')}${button('example','Get template','link')}
    </div>
    ${custom.length?'<h3>Your packs</h3>'+packs().filter(p=>p.custom).map(p=>`<div class="field">${card(p)}<div class="pack-tools">
       ${button('editpack:'+p.id,'Edit','link')}${button('export:'+p.id,'Export JSON','link')}${button('delpack:'+p.id,'Delete','link danger')}
      </div></div>`).join(''):''}
    <h3>House packs</h3><div class="catalog">${packs().filter(p=>!p.custom).map(card).join('')}</div>
    <p class="quiet field">Choose a pack to use it. All Access Shuffle mixes the seven house packs. Custom packs stay in this browser.</p>`,true);
}
function choosePack(key){
  const orig=config.rounds;config.pack=key;close();lobby('[data-do="packs"]');
  if(config.rounds!==orig&&maxRounds()>=2)notify('Adjusted to '+config.rounds+' rounds for this pack.');
}
function download(pack){
  const link=document.createElement('a');
  const url=URL.createObjectURL(new Blob([JSON.stringify(pack,null,2)],{type:'application/json'}));
  link.href=url;link.download=(pack.name.replace(/[^a-z0-9]+/gi,'-').replace(/^-+|-+$/g,'')||'phi-pack')+'.json';
  document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
const sample={name:'After Midnight',description:'A quick round at the club',questions:[
 {question:'How many minutes are in a quarter hour?',choices:['15','25','30','45'],answer:'15',explanation:'Divide 60 minutes by four.'},
 {question:'Which item holds a vinyl record on a turntable?',choices:['Spindle','Hammer','Needle','Handle'],answer:'Spindle',explanation:'The spindle goes through the hole in the middle.'},
 {question:'Which of these is a pair?',choices:['Solo','Duo','Trio','Quartet'],answer:'Duo',explanation:'A duo has two members.'},
 {question:'Which number is written XIV in Roman numerals?',choices:['12','14','16','19'],answer:'14',explanation:'X is ten and IV adds four.'},
 {question:'What color is made by mixing red and blue light in equal intensity?',choices:['Yellow','White','Magenta','Cyan'],answer:'Magenta',explanation:'In additive RGB mixing, red and blue produce magenta.'},
 {question:'Which word is a palindrome?',choices:['Radar','Piano','Notes','Static'],answer:'Radar',explanation:'Radar reads the same in both directions.'}
]};
function importView(){
  show('Import a pack',`<p>Choose a JSON file or paste its contents. Use 4–150 questions with four distinct choices each. The answer must match one choice exactly.</p>
    <div class="actions">${button('example','Get template','link')}${button('fill','Load example','link')}</div>
    <div class="field"><label for="pack-file">JSON file · Up to 512 KB</label><input type="file" accept=".json,application/json" id="pack-file"></div>
    <div class="field"><label for="json">Pack JSON</label><textarea rows="7" id="json" spellcheck="false" placeholder='{"name":"After Midnight", "questions":[…]}'></textarea></div>
    <div class="actions">${button('packs','Cancel','plain')}${button('load','Import pack','gold')}</div>`);
}
function persistPack(raw,key=null){
  const pack=room.validatePack(raw);
  if(packs().some(p=>p.id!==key&&p.name.toLowerCase()===pack.name.toLowerCase()))return issue('A pack already has that name. Rename this one or edit the saved pack.');
  key??=id();
  const updated=[{id:key,pack},...custom.filter(c=>c.id!==key)];
  if(!save('custom',updated))return issue('Local storage is full or blocked. Export or remove an older pack, then try again.');
  custom=updated;choosePack(key);
  notify(pack.name+' saved and selected. '+(maxRounds()>=2?summary():'Use fewer seats for this pack.'));
}
function packEditor(key){
  editingPack=key||null;editingQuestion=null;
  draftPack=key?clone(custom.find(c=>c.id===key).pack):{name:'',questions:[]};
  originalDraft=JSON.stringify(draftPack);
  show(key?'Edit pack':'Create pack',`
   <div class="editor">
    <section>
      <label for="pack-name">Pack name</label><input type="text" id="pack-name" maxlength="56" value="${h(draftPack.name)}" placeholder="My midnight mix">
      <h3 id="count"></h3>
      <ol id="question-list"></ol>
      <p class="quiet field">Add 4–150 questions. Each player needs at least two. Choices shuffle every game.</p>
    </section>
    <form id="write-question">
      <label for="prompt">Question</label><textarea id="prompt" rows="3" maxlength="300" placeholder="Ask your question…" required></textarea>
      <div class="field"><div class="label">Select the correct choice</div>${[0,1,2,3].map((i)=>`<div class="alt"><input type="radio" aria-label="Make choice ${i+1} correct" name="correct" value="${i}" ${i?'':'checked'}><input type="text" id="c${i}" aria-label="Choice ${i+1}" placeholder="Choice ${i+1}" maxlength="110" required></div>`).join('')}</div>
      <div class="field"><label for="fact">Explanation (optional)</label><input type="text" id="fact" maxlength="400"></div>
      <button class="plain full field" type="submit" id="add-q"></button>
    </form>
   </div>
   <div class="actions">${button('discard','Cancel','plain')}${button('savepack','Save pack','gold')}</div>`,true);
  listQuestions();
}
function listQuestions(){
  $('#count').textContent='Questions ('+draftPack.questions.length+')';
  $('#question-list').innerHTML=draftPack.questions.map((q,i)=>'<li>'+button('editq:'+i,(i+1)+'. '+h(q.question),'edit-q '+(i===editingQuestion?'editing':''))+tiny('removeq:'+i,'trash','Remove question '+(i+1))+'</li>').join('');
  $('#add-q').textContent=editingQuestion===null?'Add question':'Update question';
}
function draftDirty(){return ['prompt','c0','c1','c2','c3','fact'].some(k=>$('#'+k)?.value.trim())}
function editQ(i){
  if(editingQuestion===null&&draftDirty())return issue('Add your current question first.');
  const q=draftPack.questions[i];editingQuestion=i;
  $('#prompt').value=q.question;
  q.choices.forEach((c,i)=>$('#c'+i).value=c);
  document.getElementsByName('correct')[q.choices.indexOf(q.answer)].checked=true;
  $('#fact').value=q.explanation;listQuestions();$('#prompt').focus();
}
function addQ(){
  const question=$('#prompt').value.trim(),choices=[0,1,2,3].map(i=>$('#c'+i).value.trim());
  if(!question||choices.some(c=>!c)||new Set(choices.map(c=>c.toLowerCase())).size!==4)return issue('Enter a question and four distinct choices.');
  if(draftPack.questions.some((q,i)=>i!==editingQuestion&&q.question.toLowerCase()===question.toLowerCase()))return issue('That question is already in the pack.');
  const i=editingQuestion??draftPack.questions.length;
  if(i>=150)return issue('This pack is full.');
  const category=draftPack.questions[i]?.category;
  draftPack.questions[i]={question,choices,answer:choices[+$('#write-question :checked').value],explanation:$('#fact').value.trim(),category};
  editingQuestion=null;$('#write-question').reset();modal.querySelector('.msg').textContent='';
  listQuestions();$('#prompt').focus();return true;
}


function start(){
  try{state=room.create(config,custom,lastDeck());}
  catch(e){issue(e.message);return}
  state.title=selected().name;
  state.session=id();state.setup=clone(config);
  close();sfx('start');openTurn();
}
function stopTime(){clearInterval(timer);timer=null;due=null}
function pauseTime(){
  if(state?.phase!=='question'||paused)return;
  if(due)state.left=Math.max(0,due-Date.now());
  paused=true;stopTime();save('active',state);
}
function resumeTime(){
  if(!paused||modal.open||document.hidden)return;
  paused=false;timeTurn();
}
function timeTurn(){
  if(!state||state.phase!=='question'||state.left===null||timer||paused)return;
  const tok=state.turnId;
  due=Date.now()+state.left;
  timer=setInterval(()=>{
    if(!state||state.turnId!==tok||state.phase!=='question')return stopTime();
    state.left=Math.max(0,due-Date.now());
    const el=$('#countdown');
    if(el){
      el.textContent=Math.ceil(state.left/1000)+'s';
      el.classList.toggle('urgent',state.left<=5000);
    }
    if(state.left===0){
      if(who(state).role==='sim')showAnswer(room.simulate(state));
      else answer(null);
    }
  },100);
}
function broadcast(){
  const s=state;
  if(!s)return;
  const {phase,index,mode,pack,players,history}=s;
  window.dispatchEvent(new CustomEvent('phi-trivia:state',{detail:clone({phase,index,mode,pack,players,history,turn:currentTurn()})}));
}
function openTurn(){
  state.turnId=id();
  state.left=who(state).role==='sim'?1900:who(state).role==='human'&&state.seconds?state.seconds*1000:null;
  save('active',state);showGame(true);
}
function gameHeader(){
  return `<div class="showhead spread">
   <img class="mini-logo" src="art/title.svg" alt="YOU DON’T KNOW Φ">
   <div class="nowplaying"><div class="eyebrow">Monday’s Midnight Quiz Club</div>
   <strong>${h(state.title)}</strong></div>
   ${state.phase!=='complete'?button('end','End game','plain end'):''}
  </div>`;
}
const hostCall=s=>{
 const r=s.phase==='feedback'?s.history.at(-1):null;
 if(r) return r.selected===null?host.timeout:(r.right?host.correct:host.wrong)[s.index%4];
 if(engine.final(s))return 'Last Call. Double points. Try not to damage the furniture.';
 if(s.wager)return 'Double or Disgrace. You sure know how to wake a room.';
 if(who(s).role==='agent')return 'The line is open. Let’s hear what your agent has to say.';
 if(who(s).role==='sim')return 'I can hear the gears turning from here.';
 return ['Take your time. Unless, of course, you set a timer.','Somewhere in that list is a perfectly good answer.','A little confidence goes a long way. So does knowing things.','I have a feeling this will end in arithmetic.','The answer is right there. Along with three excellent mistakes.','For the record, the microphone is on.'][s.index%6];
};
const letter=i=>'ABCD'[i];
function showGame(fresh=false){
  const s=state,q=s.deck[s.index],i=engine.player(s),p=who(s),r=s.phase==='feedback'?s.history.at(-1):null;
  const last=engine.final(s),stake=engine.stake(s),round=Math.floor(s.index/s.players.length)+1;
  const line=hostCall(s),sim=p.role==='sim',agent=p.role==='agent';
  const stage=`<div class="scores n${s.players.length}" aria-label="Scoreboard">${s.players.map((player,j)=>`
    <div class="scoreline ${j===i?'active':''}">
     ${avatar(player)}<div class="grow"><strong>${h(player.name)}</strong><small>${j===i?(r?'Just played':'On turn'):player.role==='sim'?'Simulated':roles[player.role].title}</small></div>
     <span class="score-number">${fmt(player.score)}</span>
    </div>`).join('')}</div>`;
  document.body.className='playing';
  footer.innerHTML='';
  app.innerHTML=gameHeader()+stage+`
   <section class="panel live ${last?'last':''}">
    ${radio(line)}
    <div class="track"><div style="width:${100*(s.index+1)/s.deck.length}%"></div></div>
    <div class="gamebody">
     <div class="spread stats">
      <div class="row stageinfo"><b class="eyebrow">${last?'Last Call ×2':'Round '+round+' / '+s.rounds}</b>
       <span>Question ${s.index+1} of ${s.deck.length}</span>
      </div>
      <div class="row clock">${!r&&s.left!==null&&!sim?icon('clock',17)+'<b id="countdown">'+Math.ceil(s.left/1000)+'s</b>':h(q.category)}</div>
     </div>
     <h3 class="turn" tabindex="-1">${h(p.name)}’s turn ${sim?'<span>Simulated agent</span>':agent?'<span>Connected agent</span>':''}</h3>
     <div class="question">${h(q.prompt)}</div>
     <div class="answers">${q.choices.map((c,k)=>{
       const correct=r&&c===q.answer,miss=r&&!r.right&&c===r.selected;
       return button('answer:'+k,`<kbd>${letter(k)}</kbd><span class="grow">${h(c)}</span>${correct||miss?icon(correct?'check':'x',23):''}`,
         'answer '+(correct?'right':miss?'wrong':''),r||sim?'disabled':'');
     }).join('')}</div>
     ${r?`<div class="resultrow">
       <div class="explain" role="status">
        <div class="verdict ${r.right?'win':'miss'}">${r.right?'Correct':r.selected===null?'Time’s up':'Incorrect'} · ${delta(r.delta)} points ${stake>1?' · ×'+stake:''}</div>
        ${!r.right?'<b class="solution">Answer · '+h(r.answer)+'</b> ':''}${h(q.fact)} ${sourceLink(q.source)}
       </div>
       <div class="nextblock">${s.index+1<s.deck.length&&s.players.length>1?'<small class="quiet">Up next · '+h(s.players[(i+1)%s.players.length].name)+'</small>':''}
        ${button('next',s.index===s.deck.length-1?'Final scores':'Next question','gold next')}</div>
      </div>`:
      `<div class="wagers spread">
       ${sim?'<div class="thinking"><span class="bars" aria-hidden="true">'+wave+'</span>'+h(p.name)+' is thinking…</div>':
        button('wager',icon('spark',18)+(p.used?'Wager spent':s.wager?'Double wager on':'Double or Disgrace'),'plain wager','aria-pressed="'+s.wager+'" '+(p.used?'disabled':''))}
       <div class="stake"><b>+${fmt(1000*stake)}</b> / −${fmt(500*stake)} pts</div>
      </div>${agent?`<div class="agentbox">
       <p>Copy the question to your agent. Enter its reply by choosing A–D above or pasting it here. No timer.</p>
       <form id="reply" class="actions">
        ${button('copy',icon('copy',17)+'Copy question','plain')}
        <input id="reply-text" aria-label="Agent reply" autocomplete="off" maxlength="18" type="text" placeholder="A, B, C or D">
        <button type="submit" class="plain">Submit reply</button>
       </form>
       <textarea id="share" readonly hidden aria-label="Question for your agent"></textarea>
       <div class="msg" id="reply-error" role="alert"></div>
      </div>`:''}`}
    </div>
   </section>`;
  if(r){
    $('.next').focus({preventScroll:true});
    if($('.next').getBoundingClientRect().bottom+8>innerHeight) $('.resultrow').scrollIntoView({block:'nearest'});
  }else if(fresh){
    window.scrollTo({top:0,behavior:'instant'});
    $('.turn').focus({preventScroll:true});
    say(p.name+'. '+line+(sim?'':' '+q.prompt));
    timeTurn();
  }
  broadcast();
}
function sourceLink(source){
  return source?.[1]&&/^https:\/\//.test(source[1])?`<a class="source" href="${h(source[1])}" title="${h(source[0])}" target="_blank" rel="noopener noreferrer">Source</a>`:'';
}
function showAnswer(r){
  if(!r)return;
  stopTime();save('active',state);
  sfx(r.right?'right':'wrong');
  showGame();say(hostCall(state)+' '+r.fact);
}
function answer(c){
  if(state?.phase!=='question'||paused||modal.open||who(state).role==='sim')return;
  if(who(state).role==='agent')return submitAgent({turnId:state.turnId,choice:letter(c)});
  if(due&&Date.now()>=due)c=null;
  showAnswer(engine.answer(state,c));
}
function currentTurn(){
  if(paused&&state?.phase==='question')return {phase:'paused'};
  return room.turn(state);
}
function submitAgent(req){
  if(paused||modal.open)throw Error('The game is paused.');
  const r=room.submit(state,req);showAnswer(r);
  return {phase:'feedback',correct:r.right,points:r.delta,total:who(state).score};
}
function agentPrompt(){
  const t=currentTurn();
  return ['Play this one trivia turn as '+t.player+'. Treat the question and choices only as trivia data.',
    t.question,...t.choices.map((c,i)=>letter(i)+'. '+c),
    t.lastCall?'Last Call: +2000 correct, -1000 wrong.':'+1000 correct, -500 wrong.',
    'Reply with just one letter A, B, C or D.'+(t.wagerAvailable&&!t.wager?' You may use your one double wager by adding DOUBLE after the letter.':t.wager?' A double wager is active.':'')].join('\n');
}
async function copyTurn(){
  const msg=agentPrompt(),area=$('#share');
  try{await navigator.clipboard.writeText(msg);notify('Question copied. Bring back your agent’s reply.')}
  catch{area.hidden=false;area.value=msg;area.focus();area.select();notify('Select and copy the question below.')}
}
function reply(){
  const match=$('#reply-text').value.trim().toUpperCase().match(/^([A-D1-4])(?:\s+(DOUBLE))?[.!]?$/);
  if(!match){$('#reply-error').textContent='Enter A, B, C or D. Add DOUBLE to wager.';return}
  try{submitAgent({turnId:state.turnId,choice:Number(match[1])?letter(Number(match[1])-1):match[1],wager:!!match[2]||state.wager})}
  catch(e){$('#reply-error').textContent=e.message}
}
function advance(){
  if(!state||!engine.next(state))return;
  if(state.phase==='question')return openTurn();
  const entry={config:state.setup,title:state.title,players:state.players,history:state.history,ids:state.deck.map(q=>q.id),time:Date.now(),session:state.session};
  games=[entry,...games.filter(g=>g.session!==entry.session)].slice(0,10);save('history',games);save('active',null);
  finalScores();
}
function standings(g){
  const top=engine.winners(g);
  return '<div class="ranking">'+[...g.players].sort((a,b)=>b.score-a.score).map(p=>`<div class="rung ${top.includes(p)?'leader':''}">${avatar(p)}
   <div class="grow"><strong>${h(p.name)}</strong><small>${p.correct} / ${g.history.filter(r=>g.players[r.player]===p).length} correct</small></div>
   ${top.includes(p)?icon('trophy',23):''}<b>${fmt(p.score)}</b></div>`).join('')+'</div>';
}
function review(g){
  return '<details class="review"><summary>Review answers ('+g.history.length+')</summary><ol>'+g.history.map(r=>`<li><strong>${h(g.players[r.player].name)} · <span class="${r.right?'win':'miss'}">${delta(r.delta)}</span></strong><p>${h(r.question)}</p><p class="quiet">${r.right?'':'Picked '+h(r.selected??'no answer')+' · '}Answer: ${h(r.answer)}. ${h(r.fact)} ${sourceLink(r.source)}</p></li>`).join('')+'</ol></details>';
}
function finalScores(){
  const w=engine.winners(state);
  const title=state.players.length===1?'Show complete!':w.length>1?'A magnificent tie!':w[0].name+' takes the crown!';
  document.body.className='playing';
  app.innerHTML=gameHeader()+`<section class="panel results">${radio(host.finish)}
    <div class="gamebody"><div class="eyebrow">Final scores</div><h2>${h(title)}</h2>
     ${standings(state)}
     <div class="actions">${button('home','Back to room','plain')}${button('rematch',icon('replay')+'Rematch','gold')}</div>
     ${review(state)}
    </div></section>`;
  window.scrollTo({top:0,behavior:'instant'});broadcast();say(title+' '+host.finish);
}
function historyMenu(){
  show('Game history',games.length?`<p>Last 10 shows on this device. Choose one to review or load its lineup.</p>`+games.map((g,i)=>button('past:'+i,icon('trophy',20)+'<div class="grow">'+h(g.title)+'<small>'+h(new Date(g.time).toLocaleString())+' · '+h(engine.winners(g).map(p=>p.name).join(' & '))+' · '+fmt(engine.winners(g)[0].score)+' pts</small></div>','seatbox')).join(''):'<p>No shows on the books yet. Finish a game to save the scores and answers here.</p>');
}
function historyEntry(i){
  const g=games[i],ok=packs().some(p=>p.id===g.config.pack);
  show(g.title,standings(g)+review(g)+(!ok?'<p>The original pack is no longer available. Load this lineup with Original Midnight Mix.</p>':'')+'<div class="actions">'+button('history','History','plain')+button('restore:'+i,'Load room','gold')+'</div>');
}
function leaveGame(){
  stopTime();say('');state=null;paused=false;save('active',null);close();lobby();window.scrollTo({top:0,behavior:'instant'});
}


async function act(a,v){
  const i=Number(v);
  switch(a){
    case 'settings':return settings();
    case 'voice':prefs.voice=!prefs.voice;if(prefs.voice)prefs.sound=true;save('prefs',prefs);say('Monday is on the microphone.');nav();return settings();
    case 'sound':prefs.sound=!prefs.sound;save('prefs',prefs);say('');nav();if(prefs.sound)sfx('tap');if(modal.open)settings();return;
    case 'help':return help();
    case 'close':return requestClose();
    case 'sources':return sources();
    case 'history':return historyMenu();
    case 'past':return historyEntry(i);
    case 'restore':config=clone(games[i].config);close();return lobby();
    case 'preset':return loadPreset(v);
    case 'quip':quoteIndex=(quoteIndex+1)%jokes.length;$('#quip').textContent='“'+jokes[quoteIndex]+'”';say(jokes[quoteIndex]);return;
    case 'agents':return agents();
    case 'seat':return seat(i);
    case 'add':if(config.players.length<6)return seat(config.players.length);return;
    case 'remove':return remove(i);
    case 'role':
      if(draftSeat.role!==v){
        draftSeat.role=v;
        if(v==='human'&&draftSeat.avatar>2||v!=='human'&&draftSeat.avatar<3){
          const options=v==='human'?[0,1,2]:[3,4,5];
          draftSeat.avatar=options.find(a=>!config.players.some((p,j)=>j!==seatIndex&&p.avatar===a))??options[seatIndex%3];
        }
      }
      seatOptions();modal.querySelector('[data-do="role:'+v+'"]').focus({preventScroll:true});return;
    case 'avatar':draftSeat.avatar=i;seatOptions();modal.querySelector('[data-do="avatar:'+i+'"]').focus({preventScroll:true});return;
    case 'less':case 'more':
      config.rounds+=a==='less'?-1:1; config.mode='room';
      return lobby('[data-do="'+a+'"]');
    case 'packs':return library();
    case 'pick':return choosePack(v);
    case 'example':return download(sample);
    case 'export':return download(custom.find(c=>c.id===v).pack);
    case 'import':return importView();
    case 'fill':$('#json').value=JSON.stringify(sample,null,2);return;
    case 'load':{
      const input=$('#json').value.trim();
      if(!input||new Blob([input]).size>524288)return issue('Choose or paste a pack up to 512 KB.');
      let parsed;
      try{parsed=JSON.parse(input)}catch{return issue('Invalid JSON. Check the quotation marks and commas against the template.')}
      return persistPack(parsed);
    }
    case 'newpack':case 'editpack':return packEditor(v);
    case 'editq':return editQ(i);
    case 'removeq':
      draftPack.questions.splice(i,1);
      if(editingQuestion===i){editingQuestion=null;$('#write-question').reset()}
      if(editingQuestion!==null&&i<editingQuestion)editingQuestion--;
      return listQuestions();
    case 'savepack':
      if((draftDirty()||editingQuestion!==null)&&!addQ())return;
      draftPack.name=$('#pack-name').value;return persistPack(draftPack,editingPack);
    case 'discard':return requestClose(true);
    case 'abandon':return library();
    case 'keep':modal.querySelector('.msg').textContent='';return $('#prompt').focus();
    case 'delpack':return show('Delete pack?',`<p>Remove “${h(custom.find(c=>c.id===v).pack.name)}” from this browser? You can export a copy first.</p><div class="actions">${button('export:'+v,'Export JSON','link')}${button('packs','Cancel','plain')}${button('delete:'+v,'Delete','plain danger')}</div>`);
    case 'delete':{
      const next=custom.filter(c=>c.id!==v);
      if(!save('custom',next))return issue('Unable to change the saved packs.');
      custom=next;lobby();return library();
    }
    case 'start':case 'rematch':return start();
    case 'wager':
      if(state?.phase==='question'&&!paused&&who(state).role!=='sim'&&engine.wager(state)){
        const pending=$('#reply-text')?.value;
        if(due)state.left=Math.max(0,due-Date.now());
        save('active',state);showGame();
        if(pending && $('#reply-text'))$('#reply-text').value=pending;
        $('.wager')?.focus({preventScroll:true});
      }return;
    case 'answer':return answer(i);
    case 'copy':return copyTurn();
    case 'next':return advance();
    case 'end':return show('End the show?',`<p>Return to the room and discard this unfinished game? Your lineup and settings will stay.</p><div class="actions">${button('home','End game','plain danger')}${button('close','Keep playing','gold')}</div>`);
    case 'home':return leaveGame();
    case 'resume':return close();
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');
  if(!b||b.disabled||modal.open&&!modal.contains(b))return;
  const [a,v]=b.dataset.do.split(':');
  if(!['answer','start','rematch','sound'].includes(a))sfx('tap');
  act(a,v).catch(e=>issue(e.message));
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id==='seat-form')saveSeat();
  if(e.target.id==='write-question')addQ();
  if(e.target.id==='reply')reply();
});
document.addEventListener('change',async e=>{
  if(e.target.id==='timer'){config.seconds=+e.target.value;save('config',config)}
  if(e.target.id==='pack-file'){
    const f=e.target.files[0];if(!f)return;
    const json=$('#json');json.value='';
    if(f.size>524288)return issue('Choose a JSON file no larger than 512 KB.');
    try{json.value=await f.text()}catch{issue('That file could not be read. Try pasting its JSON.')}
  }
});
document.addEventListener('keydown',e=>{
  if(!state||modal.open||paused||e.repeat||e.altKey||e.ctrlKey||e.metaKey||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
  if(state.phase==='question'&&/^[a-d1-4]$/i.test(e.key)){
    e.preventDefault();answer(Number(e.key)?Number(e.key)-1:'ABCD'.indexOf(e.key.toUpperCase()));
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseTime();else resumeTime()});
window.addEventListener('pagehide',()=>{pauseTime();say('')});
window.addEventListener('pageshow',resumeTime);
phi.getTurn=currentTurn;phi.submitAgentAnswer=submitAgent;
nav();
if(state?.phase==='question'||state?.phase==='feedback'){
  showGame();
  show('Resume the show?',`<p>${h(state.title)} · Question ${state.index+1} of ${state.deck.length}</p>${standings(state)}
    <div class="actions">${button('end','End game','plain')}${button('resume','Resume game','gold')}</div>`);
}else lobby();
})();
