import {stageBase,taskBase,artifactBase,validate} from './data.js';
import {mergePortClarityPlan} from './portclarity-plan.js';
import {historyRows} from './project-history-data.js';
export const HISTORY_VERSION='project-history-2026-11-05-v2';
const patterns={velora:/port\s*clarity|velora/i,cargo:/cargo\s*district/i,workspace:/kişisel çalışma merkezi|umut.*workspace|çalışma.*merkezi/i};
export function mergeProjectHistory(input){
 const prior=mergePortClarityPlan(input),data=structuredClone(prior.data);let changed=prior.changed;
 data.appliedPlans??=[];
 if(data.appliedPlans.includes(HISTORY_VERSION))return prior;
 for(const [kind,pattern] of Object.entries(patterns)){
  const projects=data.projects.filter(p=>!p.archived&&!/^ÖRNEK/.test(p.name)&&pattern.test(p.name));
  if(projects.length!==1)continue;
  const p=projects[0];
  for(const r of historyRows.filter(r=>r.project===kind)){
   const historyKey=kind+':'+r.key;
   const matches=data.stages.filter(s=>s.projectId===p.id&&(s.historyKey===historyKey||s.title===r.title||(kind==='velora'&&Number(s.title.match(/sprint\s*(\d+)/i)?.[1])===r.order)));
   if(matches.length>1)continue;
   let s=matches[0];
   if(!s){s={...stageBase(p.id),title:r.title,kind:kind==='velora'?'Sprint':'Kilometre taşı',order:r.order,status:r.status,progress:r.status==='done'?100:0,summary:r.summary,outcomes:r.outcomes,evidence:r.evidence,nextAction:r.nextAction};data.stages.push(s);}
   // Existing status, notes, links and dependencies are never overwritten.
   s.historyKey=historyKey;s.historyRecord={label:r.label,date:r.date,order:r.order,summary:r.summary,outcomes:r.outcomes,evidence:r.evidence,nextAction:r.nextAction};
   for(const [i,t] of r.tasks.entries()){
    const key=historyKey+':task:'+i;
    if(data.tasks.some(x=>x.historyKey===key||x.stageId===s.id&&x.title===t.title))continue;
    data.tasks.push({...taskBase(p.id),stageId:s.id,...t,historyKey:key});
   }
   for(const ref of r.sources){
    const location=`https://chatgpt.com/library?file_id=${ref.id}&account_id=personal`;
    if(data.artifacts.some(x=>x.stageId===s.id&&x.location===location))continue;
    data.artifacts.push({...artifactBase(p.id),stageId:s.id,title:ref.name.slice(0,300),location,historyKey:historyKey+':source:'+ref.id,versionLabel:ref.reviewed?'Kaynak incelendi':'Envanter kaydı',description:(ref.reviewed?'Bu aşamanın aktarımında içerik incelendi.':'Dosya envanterinde bulundu; içeriği bu aktarımda doğrulanmadı.')+(ref.internalPath?'\nPaket içindeki belge: '+ref.internalPath:'')+'\nKaynak dosya kendi erişim izinlerini korur; bağlantı herkese açık bir dosya paylaşımı değildir.'});
   }
   changed=true;
  }
  const count=data.stages.filter(s=>s.projectId===p.id).length;
  if(p.plannedStageCount!==null&&p.plannedStageCount<count){p.previousPlannedStageCount=p.plannedStageCount;p.plannedStageCount=null;}
 }
 data.appliedPlans.push(HISTORY_VERSION);data.history.unshift({at:new Date().toISOString(),text:'Proje geçmişi aktarıldı: kaynaklı aşamalar ve önerilen yol haritası. Mevcut kayıtlar korundu.'});data.history=data.history.slice(0,500);
 return {data:validate(data),changed:true};
}
