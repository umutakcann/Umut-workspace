import {vocabulary} from './vocabulary-data.js';
import {phrases} from './phrase-data.js';
export const entries=[...vocabulary,...phrases],entryMap=new Map(entries.map(x=>[x.id,x]));
export const normalizeAnswer=s=>String(s).toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9'\s-]/g,'').trim().replace(/\s+/g,' ');
export const defaultDeck={entries,entryMap,packs:[['1','Paket 1 · en sık karşılaşılanlar'],...Array.from({length:19},(_,i)=>[String(i+2),`Paket ${i+2} · 100 kelime`]),['all','Tüm 2.000 kelime'],['phrases','60 günlük konuşma kalıbı']]};
export function freshArcade(){return {version:1,items:{},xp:0,days:{},pack:'1',mode:'mixed',session:null};}
export function blanked(x){const escaped=x.en.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const re=new RegExp('\\b'+escaped+'(?=\\W|$)','ig');return re.test(x.example)?x.example.replace(re,'_____'):null;}
export function shuffled(a,random=Math.random){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
export function poolFor(pack,deck=defaultDeck){if(deck!==defaultDeck)return pack==='all'||pack==='review'?deck.entries:deck.entries.filter(x=>x.pack===Number(pack));return pack==='phrases'?phrases:pack==='all'?vocabulary:pack==='review'?entries:vocabulary.filter(x=>x.pack===Number(pack));}
export function makeRound(s,pack,mode,now=Date.now(),random=Math.random,deck=defaultDeck){
 let pool=poolFor(pack,deck);if(pack==='review')pool=pool.filter(x=>s.items[x.id]&&s.items[x.id].due<=now);
 const due=shuffled(pool.filter(x=>s.items[x.id]&&s.items[x.id].due<=now),random).sort((a,b)=>(s.items[b.id].wrong||0)-(s.items[a.id].wrong||0));
 const fresh=shuffled(pool.filter(x=>!s.items[x.id]),random),other=shuffled(pool.filter(x=>s.items[x.id]?.due>now),random);
 const selected=[...due.slice(0,5),...fresh,...due.slice(5),...other].slice(0,10);
 if(!selected.length)return null;
 return {ids:selected.map(x=>x.id),index:0,mode,results:[],answered:false,feedback:null};
}
export function modeFor(round,x){const m=round.mode==='mixed'?['meaning','cloze','spell'][round.index%3]:round.mode;return m==='cloze'&&!blanked(x)?'meaning':m;}
export function choicesFor(x,random=Math.random,deck=defaultDeck){const distinct=new Set([x.tr.toLocaleLowerCase('tr')]),other=[];for(const y of shuffled(deck.entries.filter(y=>y.kind===x.kind),random)){const key=y.tr.toLocaleLowerCase('tr');if(!distinct.has(key)){distinct.add(key);other.push(y);if(other.length===3)break;}}return shuffled([x,...other],random);}
export function scoreAnswer(s,value,now=Date.now(),day=new Date(now).toISOString().slice(0,10),deck=defaultDeck){
 const out=structuredClone(s),r=out.session;if(!r||r.answered||r.index>=r.ids.length)return out;
 const x=deck.entryMap.get(r.ids[r.index]),mode=modeFor(r,x),correct=mode==='meaning'?value===x.id:(x.kind==='file'?String(value).trim().toLowerCase()===x.en.toLowerCase():normalizeAnswer(value)===normalizeAnswer(x.en));
 const old=out.items[x.id]||{right:0,wrong:0,step:0,due:0,days:[]};const step=correct?Math.min(5,old.step+1):0;
 out.items[x.id]={right:old.right+(correct?1:0),wrong:old.wrong+(correct?0:1),step,due:now+(correct?[1,3,7,14,30][step-1]*86400000:600000),days:correct?[...new Set([...old.days,day])].slice(-10):old.days};
 out.xp+=correct?10:0;out.days[day]=(out.days[day]||0)+1;r.results.push(correct);r.answered=true;r.feedback={correct,value:String(value).slice(0,300)};return out;
}
export function mastered(c){return c&&c.step>=3&&c.days.length>=3;}
export function validateArcade(s,deck=defaultDeck){
 const {entryMap}=deck;
 const must=(v)=>{if(!v)throw Error('Kelime oyunu kaydı geçersiz.');};
 must(s&&s.version===1&&s.items&&typeof s.items==='object'&&!Array.isArray(s.items)&&s.days&&typeof s.days==='object'&&!Array.isArray(s.days));
 must(Number.isSafeInteger(s.xp)&&s.xp>=0&&Object.keys(s.items).length<=deck.entries.length&&Object.keys(s.days).length<=5000);
 must((s.pack==='review'||deck.packs.some(([key])=>key===s.pack)));must(['mixed','meaning','cloze','spell'].includes(s.mode));
 for(const [id,c]of Object.entries(s.items)){must(entryMap.has(id)&&c&&Number.isInteger(c.step)&&c.step>=0&&c.step<=5&&Number.isFinite(c.due)&&c.due>=0&&Number.isSafeInteger(c.right)&&c.right>=0&&Number.isSafeInteger(c.wrong)&&c.wrong>=0&&Array.isArray(c.days)&&c.days.length<=10&&c.days.every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)));}
 for(const [d,n]of Object.entries(s.days))must(/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isSafeInteger(n)&&n>=0);
 if(s.session){const r=s.session;must(Array.isArray(r.ids)&&r.ids.length>0&&r.ids.length<=10&&new Set(r.ids).size===r.ids.length&&r.ids.every(id=>entryMap.has(id))&&Number.isInteger(r.index)&&r.index>=0&&r.index<=r.ids.length&&['mixed','meaning','cloze','spell'].includes(r.mode)&&typeof r.answered==='boolean'&&Array.isArray(r.results)&&r.results.every(v=>typeof v==='boolean')&&r.results.length===r.index+(r.answered?1:0));must(!r.feedback||(typeof r.feedback.correct==='boolean'&&typeof r.feedback.value==='string'&&r.feedback.value.length<=300));}
 return s;
}
