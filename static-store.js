/* GitHub Pages storage: no private backend, credentials or network writes. */
(() => {
 const STORAGE='hangar-public-v1';
 const clone=x=>JSON.parse(JSON.stringify(x));
 const empty=()=>({accounts:Array.from({length:12},(_,i)=>'帳戶 '+(i+1)),own:{},stars:{},tags:{},imports:[],archived:0,max_stars:5});
 function load(){const raw=localStorage.getItem(STORAGE);return raw?JSON.parse(raw):empty()}
 function save(s){localStorage.setItem(STORAGE,JSON.stringify(s))}
 function put(s,k,a,n,star){
  if(n){(s.own[k]??={})[a]=n}else{delete(s.own[k]||{})[a];delete(s.stars[k]||{})[a]}
  if(star!==undefined){if(star===null)delete(s.stars[k]||{})[a];else(s.stars[k]??={})[a]=star}
 }

 // Initialize the published roster once, preserving edits already made in this browser.
 const ready=(async()=>{
  const response=await fetch('data/roster.json',{cache:'no-cache'});
  if(!response.ok)throw Error('無法載入已發布陣容，請重新整理');
  const seed=await response.json(),current=load();
  if(current.publishedVersion===seed.version)return;
  for(const field of ['own','stars','tags']){
   const combined=clone(seed[field]||{});
   for(const [key,value] of Object.entries(current[field]||{})){
    combined[key]=field==='tags'?[...new Set([...(combined[key]||[]),...value])]:{...(combined[key]||{}),...value};
   }
   current[field]=combined;
  }
  current.accounts=seed.accounts.map((name,i)=>current.accounts[i]&&current.accounts[i]!=='帳戶 '+(i+1)?current.accounts[i]:name);
  current.publishedVersion=seed.version;save(current);
 })();
 window.HangarStatic={async request(path,b={},catalog){
  await ready;
  const s=load(),a=String(b.acct),k=b.kind+':'+b.id;
  const entity=(kind,id)=>{if(!catalog[kind]?.has(id))throw Error('找不到圖鑑項目');return kind+':'+id};
  const account=()=>{if(!Number.isInteger(+a)||+a<1||+a>s.accounts.length)throw Error('請先選擇帳戶')};
  const pilot=key=>{const [kind,id]=key.split(':');const p=kind==='unit'&&catalog.unit.get(id)?.pilot;return p&&catalog.pilot.has(p)?'pilot:'+p:null};
  if(path==='/api/published/restore'){
   account();const response=await fetch('data/roster.json',{cache:'no-cache'});if(!response.ok)throw Error('無法載入已發布陣容');const seed=await response.json();
   localStorage.setItem(STORAGE+'-backup-'+Date.now(),JSON.stringify(s));
   for(const field of ['own','stars']){
    for(const row of Object.values(s[field]))delete row[a];
    for(const [key,row] of Object.entries(seed[field]||{}))if(row[a]!=null)(s[field][key]??={})[a]=row[a];
   }
   s.accounts[+a-1]=seed.accounts[+a-1];save(s);return {ok:true};
  }
  if(path==='/api/health')return {ready:false,engine:'static',sdk:false,sdk_help:'AI 截圖辨識請使用本機版'};
  if(path==='/api/state')return clone(s);
  if(path==='/api/legacy')return {fit:0,archive:0}; // Old storage remains intact.
  if(path==='/api/recognize')throw Error('AI 截圖辨識請使用本機版');
  if(path==='/api/tags'){entity(b.kind,b.id);s.tags[k]=[...new Set(b.tags.map(t=>String(t).trim()).filter(Boolean))];save(s);return {ok:true}}
  if(path==='/api/account/rename'){account();const name=String(b.name||'').trim().slice(0,30);if(!name)throw Error('請輸入帳戶名稱');s.accounts[+a-1]=name;save(s);return {ok:true}}
  if(path==='/api/own'){
   account();entity(b.kind,b.id);const n=Math.min(99,Math.max(0,Math.round(+b.count)||0));const p=n&&!s.own[k]?.[a]?pilot(k):null;
   put(s,k,a,n,b.stars);if(p&&!s.own[p]?.[a])put(s,p,a,1);save(s);return {ok:true,pilot:p?.split(':')[1]||''};
  }
  if(path==='/api/import/undo'){
   const rec=s.imports.find(i=>i.job_id===b.job_id);if(!rec)throw Error('找不到這次匯入');if(rec.undone)return {ok:true,already:true};
   let kept=0;for(const c of rec.changes){const acct=String(rec.acct);if((s.own[c.key]?.[acct]||0)!==c.after||(s.stars[c.key]?.[acct]??null)!==c.star_after){kept++;continue}put(s,c.key,acct,c.before,c.star_before)}
   rec.undone=true;save(s);return {ok:true,kept};
  }
  if(path==='/api/import/commit'||path==='/api/roster/clear'){
   account();const prev=s.imports.find(i=>i.job_id===b.job_id);if(prev)return {ok:true,already:true,job_id:b.job_id,summary:prev.summary,removed:0};
   const merged=new Map(),stars=new Map(),auto=new Set(),clear=path.endsWith('/clear');
   if(clear){for(const key of Object.keys(s.own))if(s.own[key][a])merged.set(key,0)}
   else for(const it of b.items||[]){const key=entity(it.kind,it.id);if(it.auto){auto.add(key);continue}merged.set(key,Math.max(merged.get(key)||0,Math.min(99,Math.max(1,+it.count||1))));if(it.stars!=null)stars.set(key,+it.stars);if(b.with_pilots!==false&&pilot(key))auto.add(pilot(key))}
   for(const key of auto)if(!merged.has(key)&&!s.own[key]?.[a])merged.set(key,1);
   const changes=[],summary={added:0,updated:0,skipped:0};
   for(const [key,n] of merged){const before=s.own[key]?.[a]||0,after=b.policy==='add'?Math.min(99,before+n):n,star_before=s.stars[key]?.[a]??null,star_after=clear?null:(stars.get(key)??star_before);
    if(before===after&&star_before===star_after){summary.skipped++;continue}
    summary[before?'updated':'added']++;changes.push({key,before,after,star_before,star_after});put(s,key,a,after,star_after);
   }
   s.imports.push({job_id:b.job_id,acct:+a,policy:clear?'clear':b.policy,at:Date.now()/1000,mock:false,summary,changes,undone:false});save(s);return {ok:true,job_id:b.job_id,summary,removed:changes.length};
  }
  throw Error('公開版未支援此操作');
 }};
})();
