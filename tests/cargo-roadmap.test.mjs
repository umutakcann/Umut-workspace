import test from 'node:test';
import assert from 'node:assert/strict';
import {blank,normalize} from '../dist/data.js';
import {mergeCargoRoadmap} from '../dist/cargo-roadmap.js';
test('Cargo import records source versions separately without inventing tests or acceptance',()=>{
 const original=blank(),r=mergeCargoRoadmap(original),p=r.data.projects.find(p=>p.name==='Cargo District');
 assert.equal(p.cargoRoadmap.version,'3.22.1');assert.equal(p.cargoRoadmap.build,32);
 assert.equal(r.data.stages.length,3);assert.ok(r.data.stages.every(s=>s.status==='unknown'&&s.progress===0));
 assert.equal(r.data.artifacts.find(a=>a.cargoKey==='older-pdf').versionLabel,'Eski sürüm referansı');
 assert.ok(r.data.stages.find(s=>s.cargoKey==='cargo322').evidence.includes('3.22.1 için yeni test koşusu değildir'));
 assert.deepEqual(normalize(JSON.parse(JSON.stringify(r.data))),r.data);
});
test('Cargo import repeats safely and preserves user notes',()=>{
 const first=mergeCargoRoadmap(blank()).data;first.stages[0].outcomes='Kendi kaydım';
 assert.deepEqual(mergeCargoRoadmap(first),{data:first,changed:false});
 const ambiguous=blank();ambiguous.projects.push({...ambiguous.projects[1],id:crypto.randomUUID()});
 assert.equal(mergeCargoRoadmap(ambiguous).changed,false);
});
