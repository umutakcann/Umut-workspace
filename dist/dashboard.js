import {states} from './data.js';

const paths={
 sun:'M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0',
 bell:'M18 9a6 6 0 0 0-12 0c0 7-3 6-3 8h18c0-2-3-1-3-8ZM10 21h4',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5',
 down:'m6 9 6 6 6-6',
 calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m-14 5h3',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 done:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 12l3 3 5-6',
 stages:'m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
 projects:'M2 7a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z M2 10h20',
 cargo:'m12 2 9 5v10l-9 5-9-5V7zm9 5-9 5-9-5m9 5v10M7.5 4.5l9 5V14',
 indie:'M8 6h8c4 0 4.5 4 6 11 .5 4-3 4-6 0H8c-3 4-6.5 4-6 0C3.5 10 4 6 8 6Z M6 11.5h5M8.5 9v5m7-2h.2m2-2h.2'
};
export const dashboardIcons={
 ...Object.fromEntries(Object.entries(paths).map(([k,d])=>[k,`<path d="${d}"/>`])),
 home:[3,14].flatMap(x=>[3,14].map(y=>`<rect x="${x}" y="${y}" width="7" height="7" rx="2"/>`)).join(''),
 velora:'<path d="M2 4h5l5 10L17 4h5L12 21Z" fill="currentColor" stroke="none"/>',
 work:'<path d="m2 7 5 10 5-9 5 9 5-10" stroke-width="3"/>'
};
const hue=i=>['#a099ff','#47e2f3','#ff83bc','#52e6b4','#ffc86c'][i%5];
const short=(s,month=false)=>new Date(s+(month?'-01':'')+'T12:00:00').toLocaleDateString('tr-TR',month?{month:'short',year:'2-digit'}:{day:'numeric',month:'short'});
const today=()=>{const n=new Date();return [n.getFullYear(),String(n.getMonth()+1).padStart(2,'0'),String(n.getDate()).padStart(2,'0')].join('-')};
const ratio=(n,d)=>d?Math.round(n*100/d):0;
const kind=p=>/velora|portclarity/i.test(p.name)?'velora':p.cargoRoadmap||/cargo district/i.test(p.name)?'cargo':p.founderRoadmap||/indie founder/i.test(p.name)?'indie':/çalışma merkezi/i.test(p.name)?'work':'projects';
const parts=['Tamamlandı','Açık','Doğrulanacak'];
const track=pc=>`<span class="track"><i style="width:${pc}%"></i></span>`;

export function overview(data,projects,scope=''){
 const list=projects.filter(p=>!scope||scope===p.id),ids=new Set(list.map(p=>p.id)),included=x=>ids.has(x.projectId);
 const stages=data.stages.filter(included),tasks=data.tasks.filter(included),artifacts=data.artifacts.filter(included);
 const done=tasks.filter(t=>t.status==='done'),open=tasks.filter(t=>t.status!=='done');
 const dated=open.filter(t=>t.due).sort((a,b)=>a.due.localeCompare(b.due));
 const groups=[stages.filter(s=>s.status==='done'),stages.filter(s=>!['done','unknown'].includes(s.status)),stages.filter(s=>s.status==='unknown')];
 open.sort((a,b)=>Number(b.status==='doing')-Number(a.status==='doing')||(a.due||'9999').localeCompare(b.due||'9999')||Number(b.priority==='high')-Number(a.priority==='high'));
 return {list,stages,tasks,artifacts,done,open,dated,groups,priority:open.filter(t=>t.priority==='high')};
}

export function deadlines(dated,monthly){
 const days=new Map();
 for(const task of dated){
  const key=monthly?task.due.slice(0,7):task.due;
  if(!days.has(key))days.set(key,[]);
  days.get(key).push(task);
 }
 return [...days].map(([key,items])=>({label:short(key,monthly),key,items}));
}
// Smooth curves bounded by adjacent observations; axis values stay true to records.
function trace(nums,w,h,max,id,color){
 const points=nums.map((n,i)=>[nums.length===1?w/2:i*w/(nums.length-1),h-n/max*h]);
 let line='M'+points[0].join(' ');
 points.slice(1).forEach(([x,y],i)=>{
  const [px,py]=points[i],dx=(x-px)*.42;
  line+=` C${px+dx} ${py} ${x-dx} ${y} ${x} ${y}`;
 });
 const svg=`<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".46"/><stop offset="1" stop-color="${color}" stop-opacity=".01"/></linearGradient></defs>
 ${nums.length>1?`<path d="${line} L${w} ${h}H0Z" fill="url(#${id})"/><path d="${line}" fill="none" stroke="${color}" stroke-width="2.4" vector-effect="non-scaling-stroke"/>`:''}`;
 return {points,svg};
}
// Small charts are cumulative records by stage order, not forecasts.
function spark(records,stages,i){
 const orders=new Map(stages.map(s=>[s.id,s.historyRecord?.order??s.order]));
 const max=Math.max(...orders.values(),1),counts=Array(13).fill(0);
 for(const r of records){
  const k=orders.get(r.stageId||r.id);
  if(k!=null)counts[Math.min(12,Math.max(1,Math.ceil(k/max*12)))]++;
 }
 for(let j=1;j<counts.length;j++)counts[j]+=counts[j-1];
 if(!counts[12])return '';
 const {svg}=trace(counts,100,36,counts[12],'spark'+i,hue(i));
 return `<svg class="spark" viewBox="-1 -5 107 44" aria-hidden="true"><title>Aşama sırasına göre birikimli kayıtlar</title>${svg}<circle cx="100" cy="0" r="3.2" stroke="#111325" stroke-width="1.5" fill="currentColor"/></svg>`;
}
const grid=step=>Array.from({length:5},(_,i)=>`<div class="gridline" style="top:${i*25}%"><span>${(4-i)*step}</span></div>`).join('');

export function createDashboard({app,icon,esc,btn,row,openSheet,active,read,pick}){
 let scope='',monthly=false;
 const current=(all=false)=>overview(read(),active(),all?'':scope);
 const mark=(p,size=20)=>`<span class="p-mark" style="--tone:${hue(active().indexOf(p))}">${icon(kind(p),size)}</span>`;
 const go=(name,label,symbol,selected)=>`<button class="${selected?'active':''}" data-action="${name}" ${selected?'aria-current="page"':''}>${icon(symbol,19)}${label}</button>`;
 const brand=`<button data-action="home" class="brand"><span>${icon('work',24)}</span>Workspace</button>`;
 const search=`<button data-action="dash-find" aria-label="Çalışma alanında ara" class="quick-search">${icon('search',17)}<span>Ara…</span><kbd>Ctrl K</kbd></button>`;
 const avatar=`<button class="account" data-action="settings" aria-label="Umut · Ayarlar"><b>UA</b><span>Umut<small>Kişisel alan</small></span>${icon('settings',17)}</button>`;
 const menu=[['home','Genel bakış','home'],['today','Bugün','calendar'],['projects','Projeler','projects'],['tasks','Görevler','task'],['stages','Sprintler','stages'],['outputs','Dosyalar','file'],['graph','Proje haritası','graph'],['english','İngilizce','english'],['settings','Ayarlar','settings']];
 function nav(page){
  const selected=page==='project'?'projects':page,items=menu.map(([id,label,sym])=>go(id,label,sym,id===selected));
  document.body.dataset.page=page;
  document.getElementById('nav').innerHTML=`<div class="rail">${brand}${search}
    <div class="rail-scroll"><div class="rail-group">Genel</div>${items.slice(0,3).join('')}
    <div class="rail-group">Çalışma alanı</div>${items.slice(3,8).join('')}<hr>${items[8]}</div>${avatar}</div>
    <div class="dock">${go('home','Ana sayfa','home',page==='home')}${items[2]}${items[1]}${items[7]}${go('more','Diğer','more',!['home','projects','today','english'].includes(selected))}</div>`;
  document.querySelector('header').innerHTML=brand+search+avatar;
 }
 const allLink=(name,id='')=>btn('Tümünü gör '+icon('arrow',15),name,id,'panel-link');
 function metrics(d){
  return `<section class="metrics" aria-label="Özet">${[
   ['stages','Aşamalar',d.stages,d.list.length+' aktif proje','stages'],
   ['task','Açık görevler',d.open,(d.open.length-d.dated.length)+' tarihsiz','open'],
   ['done','Tamamlanan',d.done,d.tasks.length+' görevden','done'],
   ['file','Çıktılar',d.artifacts,new Set(d.artifacts.map(a=>a.kind)).size+' farklı tür','artifacts']
  ].map(([sym,title,records,note,key],i)=>`<button class="glass metric" style="--tone:${hue(i)}" data-action="dash-list" data-id="${key}">
    <span><i>${icon(sym,17)}</i>${title}</span><strong>${records.length}</strong><small>${note}</small>${spark(records,d.stages,i)}</button>`).join('')}</section>`;
 }
 function backlog(d){
  const names=new Map(d.stages.map(s=>[s.id,s.title])),counts=new Map();
  for(const task of d.open)counts.set(task.stageId,(counts.get(task.stageId)||0)+1);
  const top=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,4);
  return `<article class="glass schedule"><div class="panel-head"><div><h2>Açık görev dağılımı</h2>
    <p>${d.open.length} tarihsiz görev · En yoğun aşamalar</p></div>${allLink('dash-list','open')}</div>
   <div class="backlog">${top.map(([id,n],i)=>`<button data-action="dash-backlog" data-id="${esc(id)}" style="--tone:${hue(i)}">
    <span class="line-name">${esc(names.get(id)||'Bağımsız görevler')}</span><b>${n}</b>
    ${track(100*n/top[0][1])}</button>`).join('')||'<p>Açık görev yok.</p>'}</div></article>`;
 }
 function chart(d){
  if(!d.dated.length)return backlog(d);
  const bins=deadlines(d.dated,monthly),values=bins.map(b=>b.items.length);
  const peak=Math.max(...values),step=Math.ceil(peak/4);
  const {svg,points}=trace(values,600,180,step*4,'chartFill','#b2a5ff');
  const selected=values.indexOf(peak);
  const tick=(i,count)=>Array.from({length:count},(_,k)=>Math.round(k*(bins.length-1)/(count-1))).includes(i);
  return `<article class="glass schedule">
    <div class="panel-head"><div><h2>Görev takvimi</h2><p>Son tarihe göre ${d.dated.length} açık görev</p></div>
     <div class="segments" role="group" aria-label="Gruplama">${['Gün','Ay'].map((name,k)=>`<button data-action="dash-period" data-id="${k}" aria-pressed="${monthly===(k===1)}">${name}</button>`).join('')}</div>
    </div>
    <div class="plot" role="group" aria-label="Tarihe dokunarak görevleri aç">
     ${grid(step)}<svg preserveAspectRatio="none" viewBox="0 0 600 180" aria-hidden="true">${svg}</svg>
     ${points.map(([x,y],i)=>{
      const b=bins[i],label=b.label+' · '+b.items.length+' görev';
      return `<button class="data-point ${i===selected?'pin':''} ${x<120?'first':x>480?'last':''}" data-action="dash-day" data-id="${esc(b.key)}" style="left:${x/6}%;--pos:${y/1.8}%;width:${Math.min(20,100/Math.max(bins.length-1,1))}%" aria-label="${esc(label)}">
       <i></i><span>${esc(label)}</span></button>
       ${tick(i,7)||tick(i,4)?`<small class="tick ${tick(i,7)?'wide':''} ${tick(i,4)?'narrow':''}" style="left:${x/6}%">${esc(b.label)}</small>`:''}`;
     }).join('')}
    </div>
   </article>`;
 }
 function ring(d){
  const total=d.stages.length,pc=ratio(d.done.length,d.tasks.length);
  let offset=0;
  return `<article class="glass distribution"><div class="panel-head"><h2>Aşama durumu</h2><small>${total} aşama</small></div>
    <div class="breakdown"><button class="donut" data-action="dash-list" data-id="group0" aria-label="Tamamlanan aşamalar">
     <svg viewBox="0 0 116 116" aria-hidden="true"><circle cx="58" cy="58" r="49" stroke="#ffffff14"/>
      ${d.groups.map((g,i)=>{
       const len=total?100*g.length/total:0;
       const arc=len?`<circle cx="58" cy="58" r="49" pathLength="100" stroke="${hue(i)}" stroke-dasharray="${len===100?100:len-Math.min(.9,len/5)} 100" stroke-dashoffset="-${offset}"/>`:'';
       offset+=len;return arc;
      }).join('')}
     </svg>
     <span><b>${total?'%'+ratio(d.groups[0].length,total):'—'}</b>Tamamlandı</span>
    </button>
    <div class="legend">${d.groups.map((g,i)=>`<button data-action="dash-list" data-id="group${i}"><i style="background:${hue(i)}"></i>${parts[i]}<b>${g.length}</b></button>`).join('')}</div></div>
    <div class="band-info"><span>Görev tamamlama</span><b>${d.tasks.length?'%'+pc:'—'}</b></div>${track(pc)}
   </article>`;
 }
 function portfolio(d){
  return `<article class="glass portfolio"><div class="panel-head"><h2>Projelerim</h2>${allLink('projects')}</div>
   ${d.list.map(p=>{
    const {stages,tasks,done}=overview(read(),[p]),pc=ratio(done.length,tasks.length);
    return `<button class="project-line" style="--tone:${hue(active().indexOf(p))}" data-action="project-select" data-id="${esc(p.id)}">
     ${mark(p)}<span class="line-name">${esc(p.name)}<small>${stages.length} aşama</small></span>
     <span class="line-bar"><small>${done.length} / ${tasks.length} görev</small>${track(pc)}</span>
     <b>${tasks.length?'%'+pc:'—'}</b>${icon('arrow',16)}
    </button>`;
   }).join('')||btn('+ Proje oluştur','project-new')}</article>`;
 }
 function queue(d,priority=false){
  const items=priority?d.priority:d.open;
  return `<article class="glass queue"><div class="panel-head"><h2>${priority?'Öncelikli işler':'Sıradaki işler'}</h2>${priority?allLink('dash-priority'):allLink('dash-list','open')}</div>
    ${items.slice(0,4).map(t=>{
     const p=d.list.find(p=>p.id===t.projectId);
     return `<button class="next-item" data-action="task-detail" data-id="${esc(t.id)}">
     ${priority?mark(p):'<span class="circle-check"></span>'}<span class="line-name">${esc(t.title)}<small>${esc(p.name)}</small></span>
     <small class="when ${priority||t.due&&t.due<today()?'late':''}">${priority?'Yüksek':t.due?esc(short(t.due)):esc(states[t.status])}</small>
    </button>`;
    }).join('')||'<p>Bekleyen görev yok.</p>'}</article>`;
 }
 function home(){
  if(!active().some(p=>p.id===scope))scope='';
  const d=current(),date=new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long',year:'numeric'});
  const overdue=d.dated.filter(t=>t.due<=today()),selected=d.list.find(p=>p.id===scope);
  app.innerHTML=`<div class="dash-head">
    <div><h1>${icon('sun',27)}Merhaba, Umut</h1><p>${date}</p></div>
    <div class="toolbar">
     <label class="scope">${icon('projects',17)}<span>${esc(selected?.name||'Tüm projeler')}</span>${icon('down',15)}
      <select id="dash-scope" aria-label="Paneldeki projeler"><option value="">Tüm projeler</option>${active().map(p=>`<option value="${esc(p.id)}" ${scope===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select>
     </label>
     <button class="bell ${overdue.length?'unread':''}" aria-label="Hatırlatmalar, ${overdue.length} görev" data-action="dash-alerts">${icon('bell',19)}</button>
     <button class="primary" data-action="export" aria-label="Çalışma alanını JSON olarak dışa aktar">${icon('download',17)}<span>Dışa aktar</span></button>
    </div>
   </div>${metrics(d)}<div class="insights">${chart(d)}${ring(d)}</div><div class="lower">${portfolio(d)}${queue(d)}</div>`;
  app.querySelector('#dash-scope').onchange=e=>{scope=e.target.value;if(scope)pick(scope);home();app.querySelector('#dash-scope').focus({preventScroll:true});};
 }
 function projectsPage(){
  const d=current(true),totals=d.list.map(p=>overview(read(),[p]));
  const step=Math.ceil(Math.max(1,...totals.map(t=>t.tasks.length))/4);
  app.innerHTML=`<div class="eyebrow">Çalışma alanı</div><div class="heading"><h1>Projeler</h1>${btn('+ Yeni proje','project-new','','primary')}</div>
   <div class="showcase">${d.list.map((p,i)=>{
    const {stages,tasks,done,artifacts}=totals[i],pc=ratio(done.length,tasks.length);
    return `<article class="glass showcase-card" style="--tone:${hue(i)}">
     <button data-action="project-select" data-id="${esc(p.id)}" class="cover">
      <span class="illustration">${mark(p,56)}<small>${String(p.priority).padStart(2,'0')}</small></span>
      <strong>${esc(p.name)}${icon('arrow',18)}</strong>
      <span>${stages.length} aşama · ${artifacts.length} çıktı</span>${track(pc)}
      <span class="measure">${done.length} / ${tasks.length} görev tamamlandı<b>${tasks.length?'%'+pc:'—'}</b></span>
     </button>
     <div class="cover-links">${[['docs','Dokümanlar'],['stages','Sprintler'],['sources','Kaynaklar']].map(([k,l])=>btn(l,'dash-'+k,p.id)).join('')}</div>
    </article>`;
   }).join('')||'<p>Yeni proje ekleyerek başla.</p>'}</div>`;
  if(!d.list.length)return;
  app.insertAdjacentHTML('beforeend',`<div class="lower compare"><article class="glass">
   <div class="panel-head"><h2>Proje iş yükü</h2><small>${d.tasks.length} görev</small></div>
   <div class="bar-key"><span>Tamamlandı</span><span>Açık</span></div>
   <div class="columns">${grid(step)}
    <div class="stacks">${d.list.map((p,i)=>{
     const {tasks,open,done}=totals[i],label=p.name+' · '+done.length+' tamamlandı · '+open.length+' açık';
     return `<button data-action="project-tasks" data-id="${esc(p.id)}" aria-label="${esc(label)}" title="${esc(label)}">
      <b>${tasks.length}</b><i style="height:${25*open.length/step}%"></i><i style="height:${25*done.length/step}%"></i>
      <span>${esc(p.name.split(' / ')[0])}</span>
     </button>`;
    }).join('')}</div>
   </div></article>${queue(d,true)}</div>`);
 }
 function show(title,sets,searching=false){
  const names=new Map(active().map(p=>[p.id,p.name])),fold=x=>x.toLocaleLowerCase('tr-TR').replaceAll('ı','i');
  const results=term=>{
   const q=fold(term.trim());
   return sets.map(([kind,label,records])=>{
    const found=records.filter(x=>!q||fold([x.title,x.name,x.description,x.summary,x.outcomes,x.kind,names.get(x.projectId)].join(' ')).includes(q));
    if(!found.length)return '';
    const links=found.map(x=>row(x.title||x.name,[names.get(x.projectId),states[x.status],x.due?short(x.due):''].filter(Boolean).join(' · '),kind==='project'?'project-select':kind+'-detail',x.id,({stage:'stages',project:'projects',task:'task'})[kind]||'file'));
    const limit=searching?5:40;
    return `<div class="result-group"><h3>${label} · ${found.length}</h3>${links.slice(0,limit).join('')}${links.length>limit?`<details><summary>Diğer ${links.length-limit} kaydı göster</summary>${links.slice(limit).join('')}</details>`:''}</div>`;
   }).join('')||'<p>Bu seçimde kayıt bulunamadı.</p>';
  };
  openSheet(title,`<input type="search" placeholder="Kayıtlarda ara…" aria-label="Kayıtlarda ara" id="global-find"><div id="global-results">${results('')}</div>`);
  const field=document.getElementById('global-find');
  field.oninput=()=>{document.getElementById('global-results').innerHTML=results(field.value);};
  if(searching)field.focus();
 }
 function action(name,id){
  const d=current(['dash-find','dash-priority'].includes(name));
  if(name==='dash-period'){
   monthly=id==='1';app.querySelector('.schedule').outerHTML=chart(d);
   app.querySelector('.segments [aria-pressed="true"]')?.focus({preventScroll:true});return;
  }
  if(name==='dash-priority')return show('Öncelikli işler',[['task','Yüksek öncelikli açık görevler',d.priority]]);
  if(name==='dash-find')return show('Çalışma alanında ara',[['project','Projeler',d.list],['stage','Aşamalar',d.stages],['task','Görevler',d.tasks],['artifact','Çıktılar',d.artifacts]],true);
  if(name==='dash-backlog')return show(d.stages.find(s=>s.id===id)?.title||'Bağımsız görevler',[['task','Açık görevler',d.open.filter(t=>t.stageId===id)]]);
  if(name==='dash-day'){
   const b=deadlines(d.dated,monthly).find(b=>b.key===id);
   if(b)show(b.label,[['task','Açık görevler',b.items]]);
   return;
  }
  if(name==='dash-alerts'){
   const now=today();
   return show('Hatırlatmalar',[['task','Bugün',d.dated.filter(t=>t.due===now)],['task','Geciken',d.dated.filter(t=>t.due<now)],['task','Yaklaşan',d.dated.filter(t=>t.due>now).slice(0,5)]]);
  }
  const set={
   stages:['stage','Aşamalar',d.stages],done:['task','Tamamlanan görevler',d.done],
   open:['task','Açık görevler',d.open],artifacts:['artifact','Çıktılar',d.artifacts],
   ...Object.fromEntries(parts.map((name,i)=>['group'+i,['stage',name+' · Aşamalar',d.groups[i]]]))
  }[id];
  if(set)show(set[1],[set]);
 }
 return {nav,home,projectsPage,action,reset:()=>{scope='';monthly=false;}};
}
