import test from 'node:test';
import assert from 'node:assert/strict';
import {overview,deadlines} from '../dist/dashboard.js';

test('Project filters exclude archived work and separate unverified stages',()=>{
 const projects=[{id:'a'},{id:'b'}];
 const data={
  stages:[{projectId:'a',status:'unknown'},{projectId:'a',status:'blocked'},{projectId:'b',status:'done'}],
  tasks:[{projectId:'a',status:'todo',due:''},{projectId:'b',status:'done'},{projectId:'archive',status:'doing',due:'2026-10-15'}],
  artifacts:[{projectId:'b'},{projectId:'archive'}]
 };
 const all=overview(data,projects),a=overview(data,projects,'a');
 assert.deepEqual(all.groups.map(g=>g.length),[1,1,1]);
 assert.equal(all.tasks.length,2);
 assert.equal(all.artifacts.length,1);
 assert.deepEqual(a.groups.map(g=>g.length),[0,1,1]);
 assert.equal(a.open.length,1);
 assert.equal(a.artifacts.length,0);
 assert.equal(a.dated.length,0);
});

test('Calendar only counts dated open work and keeps records in the right year',()=>{
 const data={stages:[],artifacts:[],tasks:[
  {id:1,projectId:'a',status:'todo',due:'2027-01-01'},
  {id:2,projectId:'a',status:'doing',due:'2026-01-31'},
  {id:3,projectId:'a',status:'todo',due:'2026-01-01'},
  {id:4,projectId:'a',status:'done',due:'2026-01-31'},
  {id:5,projectId:'a',status:'todo',due:''},
  {id:6,projectId:'a',status:'todo',due:'2026-01-31'}
 ]};
 const {dated}=overview(data,[{id:'a'}]);
 const ids=monthly=>deadlines(dated,monthly).map(b=>[b.key,b.items.map(t=>t.id)]);
 assert.deepEqual(ids(false),[['2026-01-01',[3]],['2026-01-31',[2,6]],['2027-01-01',[1]]]);
 assert.deepEqual(ids(true),[['2026-01',[3,2,6]],['2027-01',[1]]]);
 assert.deepEqual(data.tasks.map(t=>t.id),[1,2,3,4,5,6]);
});
