// Keep the Windows app current without installing background programs.
// The public build ID changes when the packaged client or Worker changes.
const valid = value => /^[a-f0-9]{32}$/.test(value);
const pollMs = 120_000;
const quietMs = 30_000;

export function createUpdateCheck({build,readVersion,canRefresh,refresh,now=Date.now}) {
  let lastActivity=now(), checking=false, done=false, nextCheck=0;
  const activity=()=>{lastActivity=now();};
  async function check(){
    if(done || checking || !valid(build) || now()<nextCheck ||
       now()-lastActivity<quietMs || !canRefresh())return;
    checking=true;
    try{
      const next=await readVersion();
      if(!valid(next) || next===build){
        nextCheck=now()+pollMs;
        return;
      }
      // Recheck eligibility after the request. An editor or upload could have opened.
      if(!canRefresh() || now()-lastActivity<quietMs)return;
      done=true;
      refresh();
    }catch{
      // An interrupted/offline check should not disturb an already open workspace.
      nextCheck=now()+pollMs;
    }finally{checking=false;}
  }
  return {activity,check};
}

// A file sign-in may return to /#projects, without the original query.
export function desktopSession(){
  const launched=new URLSearchParams(location.search).get('desktop')==='1';
  try{
    if(launched)sessionStorage.setItem('workspace-desktop-window','1');
    return launched || sessionStorage.getItem('workspace-desktop-window')==='1';
  }catch{return launched;}
}

export function watchDesktop(ready){
  if(!desktopSession())return;
  const build=document.querySelector('meta[name="workspace-build"]')?.content;
  if(!valid(build))return;
  const {activity,check}=createUpdateCheck({
    build,
    canRefresh:()=>document.visibilityState==='visible' && navigator.onLine &&
       !document.activeElement?.matches('input,textarea,select,[contenteditable]') && ready(),
    readVersion:async()=>{
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),10000);
      try{
        const response=await fetch('/workspace-version.txt',{
          signal:controller.signal,cache:'no-store',redirect:'error',credentials:'omit'
        });
        if(!response.ok)return '';
        return (await response.text()).trim();
      }finally{clearTimeout(timeout);}
    },
    refresh:()=>location.reload()
  });
  for(const event of ['input','pointerdown','keydown','wheel','touchstart','scroll'])
    window.addEventListener(event,activity,{passive:true,capture:true});
  window.addEventListener('online',check);
  document.addEventListener('visibilitychange',check);
  setInterval(check,15000);
}
