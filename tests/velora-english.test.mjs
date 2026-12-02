import test from 'node:test';
import assert from 'node:assert/strict';
import {veloraDeck} from '../dist/velora-english.js';
import {blanked,choicesFor,freshArcade,makeRound,scoreAnswer,validateArcade} from '../dist/arcade-core.js';
import {blank,normalize} from '../dist/data.js';
import {freshEnglish} from '../dist/english.js';

test('Velora packs provide usable examples and four choices per card',()=>{
 assert.equal(veloraDeck.entryMap.size,34);
 for(const card of veloraDeck.entries){
  assert.ok(blanked(card),card.en);
  assert.ok(card.translation);
  assert.equal(new Set(choicesFor(card,()=>0.5,veloraDeck).map(c=>c.tr)).size,4);
 }
 for(const [pack] of veloraDeck.packs){
  const round=makeRound(freshArcade(),pack,'mixed',0,()=>0.5,veloraDeck);
  assert.ok(round.ids.every(id=>pack==='all'||String(veloraDeck.entryMap.get(id).pack)===pack));
 }
});

test('Velora file drills check punctuation and persist independently in workspace backup',()=>{
 const general=freshArcade(), state=freshArcade();
 state.session=makeRound(state,'3','spell',0,()=>0.5,veloraDeck);
 const card=veloraDeck.entryMap.get(state.session.ids[0]);
 assert.equal(scoreAnswer(state,card.en.replace('.',''),0,'2026-11-13',veloraDeck).xp,0);
 const played=scoreAnswer(state,card.en,0,'2026-11-13',veloraDeck);
 assert.equal(played.xp,10);
 assert.throws(()=>validateArcade(played));
 const data=blank();data.english={...freshEnglish(),arcade:general,veloraArcade:played};
 const copy=normalize(JSON.parse(JSON.stringify(data)));
 assert.deepEqual(copy.english.veloraArcade,played);
 assert.deepEqual(copy.english.arcade,general);
});
