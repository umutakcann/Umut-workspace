import test from 'node:test';
import assert from 'node:assert/strict';
import {createUpdateCheck} from '../dist/desktop-update.js';

const old='a'.repeat(32), next='b'.repeat(32);

test('Idle dashboard picks up a published build once, but not a failed response or the current build',async()=>{
  let time=0,reloads=0;
  const replies=[old,'<html>offline</html>',null,next];
  const monitor=createUpdateCheck({
    build:old,now:()=>time,canRefresh:()=>true,refresh:()=>reloads++,
    readVersion:async()=>{const reply=replies.shift();if(!reply)throw Error('offline');return reply;}
  });
  await monitor.check();
  assert.equal(replies.length,4);
  for(let i=0;i<3;i++){
    time+=130000;
    await monitor.check();
    assert.equal(reloads,0);
  }
  time+=130000;
  await Promise.all([monitor.check(),monitor.check()]);
  assert.equal(reloads,1);
  assert.equal(replies.length,0);
});

test('A form or interaction during an update check protects unsaved work',async()=>{
  let time=0,editing=false,reloads=0,finish;
  const monitor=createUpdateCheck({
    build:old,now:()=>time,canRefresh:()=>!editing,refresh:()=>reloads++,
    readVersion:()=>new Promise(resolve=>{finish=resolve;})
  });
  time=40000;
  const inflight=monitor.check();
  editing=true;
  finish(next);
  await inflight;
  assert.equal(reloads,0);
  time+=200000;
  await monitor.check();
  editing=false;
  const second=monitor.check();
  monitor.activity();
  finish(next);
  await second;
  assert.equal(reloads,0);
  time+=31000;
  const idle=monitor.check();
  finish(next);
  await idle;
  assert.equal(reloads,1);
});
