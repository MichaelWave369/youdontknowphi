const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const context = { window: {} };
vm.runInNewContext(script.split('const app=document.querySelector')[0], context);
const { bank, packs, provider, engine, validateBank } = context.window.PhiTrivia;
assert.equal(bank.length, 138);
assert.equal(packs.length, 8);
assert.equal(new Set(bank.map(q=>q.prompt)).size,bank.length);
for (const pack of packs) {
  assert.equal(pack.count, pack.id==='all'?bank.length:bank.filter(q=>q.pack===pack.id).length);
  for (const q of bank.filter(q=>q.pack===pack.id)) assert.equal(q.source.length,2);
}
assert.throws(()=>provider.select('solo',Math.random,'unknown'),/Unknown question pack/);
assert.equal(validateBank(bank), true);
for (const pack of packs) {
for (const [mode, size, players] of [['mom',12,2],['duel',12,2],['solo',9,1]]) {
  for (let run=0;run<20;run++) {
    const s=engine.create({mode,pack:pack.id});
    assert.equal(s.pack,pack.id);
    assert.ok(pack.id==='all'||s.deck.every(q=>q.pack===pack.id));
    assert.equal(s.deck.length,size);
    assert.equal(s.players.length,players);
    assert.equal(new Set(s.deck.map(q=>q.id)).size,size);
    for(let i=0;i<size;i++) {
      assert.equal(engine.player(s),i%players);
      assert.equal(engine.final(s),i>=size-players);
      if(mode==='mom'&&pack.id==='original') assert.equal(s.deck[i].era, ['classic','digital','digital','classic'][i%4]);
      const q=s.deck[i];
      if(i>=size-players) assert.equal(engine.wager(s),true);
      const result=engine.answer(s,q.choices.indexOf(q.answer));
      assert.equal(result.delta,i>=size-players?4000:1000);
      assert.equal(engine.answer(s,0),null);
      assert.equal(engine.next(s),true);
    }
    assert.equal(s.phase,'complete');
    assert.equal(s.history.length,size);
    assert.equal(engine.winners(s).length,players);
    for(const p of s.players) assert.equal(p.score, size/players*1000+3000);
  }
}
}
const s=engine.create({mode:'solo'});
assert.equal(engine.wager(s),true);
assert.equal(engine.wager(s),true);
assert.equal(engine.wager(s),true);
assert.equal(engine.answer(s,null).delta,-1000);
assert.equal(engine.next(s),true);
assert.equal(engine.wager(s),false);
assert.equal(engine.answer(s,-1),null);
assert.equal(engine.answer(s,s.deck[1].choices.findIndex(a=>a!==s.deck[1].answer)).delta,-500);
console.log('PASS: question bank, 480 full games across 8 pack choices, player rotation, scoring, ties, wagers, timeout, invalid and duplicate answers.');
