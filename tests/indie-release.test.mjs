import test from 'node:test';
import assert from 'node:assert/strict';
import {blank,normalize} from '../dist/data.js';
import {mergeIndieRoadmap} from '../dist/indie-roadmap.js';
import {mergeIndieRelease,releaseSprints} from '../dist/indie-release.js';
test('release roadmap imports fifteen planned sprints with work, acceptance and dependencies',()=>{
 const d=mergeIndieRelease(mergeIndieRoadmap(blank()).data).data;
 const stages=d.stages.filter(s=>s.releasePlan);
 assert.equal(stages.length,15);
 assert.deepEqual(stages.map(s=>s.order),Array.from({length:15},(_,i)=>i+10));
 assert.ok(stages.every(s=>s.status==='planned'&&s.progress===0));
 for(const [i,s] of stages.entries()){
  const spec=releaseSprints[i];
  assert.equal(d.tasks.filter(t=>t.stageId===s.id&&t.releaseKind==='work').length,spec.items.length);
  assert.equal(d.tasks.filter(t=>t.stageId===s.id&&t.releaseKind==='acceptance').length,spec.acceptance.length);
  assert.deepEqual(s.dependsOn,i?[stages[i-1].id]:[]);
 }
 assert.equal(d.tasks.filter(t=>t.releaseKey?.startsWith('indie-release-decision-')).length,6);
 assert.equal(d.artifacts.filter(a=>a.releaseKey==='indie-release-pdf').length,1);
 assert.deepEqual(normalize(JSON.parse(JSON.stringify(d))),d);
 assert.ok(d.stages.some(s=>s.roadmapKey==='indie-s1'));
});
test('repeated release import preserves user edits and existing sprint status',()=>{
 const base=mergeIndieRoadmap(blank()).data,p=base.projects.find(p=>p.founderRoadmap);
 const existing={...base.stages[0],id:crypto.randomUUID(),title:'Sprint 10 · Kendi kaydım',order:10,status:'doing',progress:25,summary:'Özel kapsam',projectId:p.id};base.stages.push(existing);
 const first=mergeIndieRelease(base).data;
 assert.equal(first.stages.find(s=>s.id===existing.id).summary,'Özel kapsam');
 assert.equal(first.stages.find(s=>s.id===existing.id).progress,25);
 first.tasks.at(-1).resumeNote='Kullanıcı notu';
 assert.deepEqual(mergeIndieRelease(first),{data:first,changed:false});
});
