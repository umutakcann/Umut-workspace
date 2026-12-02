import test from 'node:test';
import assert from 'node:assert/strict';
import {blank,normalize} from '../dist/data.js';
import {mergeIndieRoadmap,ROAD_VERSION} from '../dist/indie-roadmap.js';
test('Roadmap distinguishes reported implementation, pending gates and proposed decisions',()=>{
 const original=blank(),r=mergeIndieRoadmap(original);
 const p=r.data.projects.find(p=>p.name==='Indie Founder');
 const stages=r.data.stages.filter(s=>s.projectId===p.id);
 assert.equal(stages.length,9);
 assert.equal(stages.filter(s=>s.status==='done').length,0);
 assert.equal(stages.filter(s=>s.status==='unknown').length,8);
 assert.equal(r.data.tasks.filter(t=>t.roadmapKey?.startsWith('indie-decision-')&&t.status==='todo').length,3);
 assert.equal(original.projects.length,3);
 assert.equal(r.data.stages.find(s=>s.roadmapKey==='indie-s6').roadmapReport.summary.includes('mobilya'),true);
 assert.deepEqual(normalize(JSON.parse(JSON.stringify(r.data))),r.data);
});
test('Repeated opens keep edits, project records and English data unchanged',()=>{
 const d=blank();d.english={version:1,start:'A2',selected:'en-01',records:{},cards:{},activity:{}};
 const once=mergeIndieRoadmap(d).data,s=once.stages[0];s.nextAction='Kendi notum';s.status='doing';s.progress=17;
 const again=mergeIndieRoadmap(once);
 assert.equal(again.changed,false);assert.deepEqual(again.data,once);
 assert.ok(again.data.appliedPlans.includes(ROAD_VERSION));
});
