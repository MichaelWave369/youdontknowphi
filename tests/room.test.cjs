'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
global.window={};
require('../dist/classic.js');
require('../dist/room.js');
const {room,engine,packs}=window.PhiTrivia;
const seats=n=>Array.from({length:n},(_,i)=>({name:'Player '+i,avatar:i,role:room.roles[i%3]}));
const config=(n,pack='original',rounds=2)=>({players:seats(n),pack,seconds:0,rounds});
const correct=s=>s.deck[s.index].choices.indexOf(s.deck[s.index].answer);
let sessions=0,answers=0;
for(const pack of packs){
 for(let count=1;count<=6;count++){
  const max=room.capacity(pack.count,count);
  for(let rounds=2;rounds<=max;rounds++){
   for(let cycle=0;cycle<4;cycle++){
    const s=room.create(config(count,pack.id,rounds));
    sessions++;
    const size=count*rounds;
    assert.equal(s.deck.length,size);
    assert.equal(new Set(s.deck.map(q=>q.prompt)).size,size);
    assert.ok(pack.id==='all'||s.deck.every(q=>q.pack===pack.id));
    for(let j=0;j<size;j++){
     s.turnId='seat-'+j;
     const final=j>=size-count;
     assert.equal(engine.final(s),final);
     assert.equal(engine.player(s),j%count);
     const turn=room.turn(s);
     const k=correct(s);
     assert.equal(turn.round,1+Math.floor(j/count));
     let result;
     if(turn.role==='agent'){
      assert.ok(!('answer' in turn)&&!('fact' in turn)&&!('deck' in turn));
      assert.equal(turn.choices[k],s.deck[j].answer);
      assert.throws(()=>room.submit(s,{turnId:'previous',choice:'A'}));
      assert.throws(()=>room.submit(s,{turnId:s.turnId,choice:'E',wager:true}));
      assert.equal(s.wager,false);
      result=room.submit(s,{turnId:s.turnId,choice:'ABCD'[k],wager:final});
     }else{
      assert.ok(!('choices' in turn));
      assert.throws(()=>room.submit(s,{turnId:s.turnId,choice:'A'}));
      if(turn.role==='sim'){
       let a=0;
       result=room.simulate(s,()=>final?0:a++?0:0.99);
      }else{
       if(final)assert.equal(engine.wager(s),true);
       result=engine.answer(s,k);
      }
     }
     assert.equal(result.delta,final?4000:1000);
     assert.throws(()=>room.submit(s,{turnId:s.turnId,choice:'A'}));
     assert.equal(engine.answer(s,0),null);
     assert.equal(engine.next(s),true);
     answers++;
    }
    assert.equal(s.phase,'complete');
    assert.equal(room.turn(s).phase,'complete');
    assert.equal(engine.winners(s).length,count);
    assert.equal(s.history.length,size);
    assert.ok(s.players.every(p=>p.score===rounds*1000+3000&&p.correct===rounds&&p.used));
   }
  }
 }
}
const makeQuestion=i=>({question:'Question '+i,choices:['red','green','blue','orange'],answer:'orange'});
const sample={name:'Test',questions:[1,2,3,4].map(makeQuestion)};
const custom=[{id:'custom1',pack:room.validatePack(sample)}];
assert.equal(room.catalog(custom).at(-1).count,4);
assert.ok(room.create(config(2,'custom1'),custom).deck.every(q=>q.answer==='orange'&&q.source[1]===null));
assert.throws(()=>room.create(config(3,'custom1'),custom));
assert.throws(()=>room.create(config(7)));
assert.throws(()=>room.create(config(2,'nonesuch')));
assert.throws(()=>room.create({...config(2),players:[seats(1)[0],seats(1)[0]]}));
assert.throws(()=>room.validatePack({}));
for(const q of [{question:' '},{answer:'Orange'},{choices:['1','2','3']},{choices:['red','RED','red','orange']},{question:'Question 2'},{question:'a'.repeat(301)}]){
 const bad=structuredClone(sample);Object.assign(bad.questions[0],q);assert.throws(()=>room.validatePack(bad));
}
const test=room.create(config(2));
const q=test.deck[0];engine.answer(test,null);assert.equal(test.players[0].score,-500);engine.next(test);
room.simulate(test,()=>.999);assert.equal(test.players[1].score,-500);engine.next(test);
assert.equal(engine.wager(test),true);
assert.equal(engine.answer(test,null).delta,-2000);
const family=room.create({...config(2,'original',6),mode:'mom'});
assert.ok(family.deck.every((q,i)=>q.era===['classic','digital','digital','classic'][i%4]));
const first=room.create(config(2,'original',6));
const second=room.create(config(2,'original',6),[],first.deck.map(q=>q.id));
assert.equal(new Set([...first.deck,...second.deck].map(q=>q.id)).size,24);
const s=room.create(config(2));
s.players[0].role='agent';s.turnId='current';
const registered={};
const mock={registerTool:(tool)=>{registered[tool.name]=tool}};
const adapter={getTurn:()=>room.turn(s),submitAgentAnswer:input=>room.submit(s,input)};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/agents.js'),'utf8'),{window:{PhiTrivia:adapter},document:{modelContext:mock},navigator:{},AbortController});
const read=registered.phi_get_turn.execute,submit=registered.phi_submit_answer.execute;
assert.equal(read({}).turnId,'current');
assert.ok(submit({turnId:'old',choice:'D'}).error);
assert.ok(submit({turnId:'current',choice:'D',wager:'true'}).error);
assert.equal(s.history.length,0);
const action={turnId:'current',choice:'ABCD'[correct(s)],wager:true};
assert.equal(submit(action).delta,2000);assert.equal(read().phase,'feedback');
assert.ok(submit(action).error);
engine.next(s);room.simulate(s,()=>.99);engine.next(s);
s.turnId='another';
assert.ok(submit(action).error);
assert.ok(submit({...action,turnId:'another'}).error);
assert.equal(s.history.length,2);
console.log('PASS:',sessions,'full room games,',answers,'scored turns, 1–6 seats, all pack and round combinations, Last Call, bets, ties, validation, timeout, repeat avoidance, and stale and invalid agent replies. Mock registration passed.');
