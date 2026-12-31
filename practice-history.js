const $=id=>document.getElementById(id);
window.__ORYNQIA_RESULTS_READY=false;
$('attemptList').textContent='Starting secure results connection…';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function loadSupabaseSDK(){
 if(window.supabase&&typeof window.supabase.createClient==='function')return window.supabase;
 const sources=[
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js',
  'https://unpkg.com/@supabase/supabase-js@2/dist/umd/supabase.js'
 ];
 let lastError;
 for(const source of sources){
  try{
   await new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    const timer=setTimeout(()=>{script.remove();reject(new Error('Secure results library timed out.'));},6000);
    script.src=source;script.async=true;
    script.onload=()=>{clearTimeout(timer);if(window.supabase&&typeof window.supabase.createClient==='function')resolve();else reject(new Error('Secure results library did not expose its client.'));};
    script.onerror=()=>{clearTimeout(timer);script.remove();reject(new Error('Secure results library could not be downloaded.'));};
    document.head.appendChild(script);
   });
   return window.supabase;
  }catch(error){lastError=error;console.warn('ORYNQIA results SDK source unavailable:',source,error?.message||error);}
 }
 throw lastError||new Error('The secure results library is unavailable.');
}
let db;
async function bootResults(){
 try{
  const sdk=await loadSupabaseSDK();
  db=sdk.createClient('https://mekiuquhbnorwigijsqa.supabase.co','sb_publishable_9hi8b3lyf-V3XGnJRa0u2g_UWiLNOsF',{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
 }catch(error){
  window.__ORYNQIA_RESULTS_READY=true;
  console.error('ORYNQIA results initialisation failed:',error);
  $('attemptList').innerHTML='<div class="empty">The secure results service could not connect. <button type="button" id="retryResults">Retry loading results</button></div>';
  $('insightSummary').textContent='Learning insights are temporarily unavailable. Your saved attempts have not been changed.';
  $('retryResults')?.addEventListener('click',()=>location.reload());
  return;
 }
async function acceptCentralSession(client){
 let payload=null;
 try{payload=JSON.parse(sessionStorage.getItem('orynqia_auth_handoff')||'null');sessionStorage.removeItem('orynqia_auth_handoff');}catch{}
 if(!payload){const p=new URLSearchParams(location.hash.slice(1));const access=p.get('access_token'),refresh=p.get('refresh_token');if(access&&refresh)payload={access_token:access,refresh_token:refresh};}
 if(!payload?.access_token||!payload?.refresh_token)return null;
 history.replaceState(null,document.title,location.pathname+location.search);
 const {data,error}=await client.auth.setSession(payload);
 if(error)throw error;
 return data.session;
}

const date=s=>s?new Date(s).toLocaleString():'Date unavailable';
let attempts=[],activeUserId=null,reviewRequest=0;
let activeResultFilter='all';
function resultType(a){
 const mode=String(a.practice_mode||'').toLowerCase();
 if(mode.includes('ai'))return 'ai_generated';
 // Offline sync records retain the original practice mode (timed/practice/etc.);
 // the server-owned settings flag is the authoritative offline indicator.
 if(mode.includes('offline')||a.settings?.offline_sync===true)return 'offline';
 return 'published';
}
function renderAttemptList(){
 const filtered=activeResultFilter==='all'?attempts:attempts.filter(a=>resultType(a)===activeResultFilter);
 const labels={all:'all completed practice attempts',ai_generated:'AI-generated exam-style practice attempts',published:'published-question CBT attempts',offline:'offline-synchronised attempts'};
 $('resultFilterSummary').textContent='Showing '+filtered.length+' of '+attempts.length+' '+labels[activeResultFilter]+'.';
 if(!filtered.length){$('attemptList').innerHTML='<div class="empty">No '+(activeResultFilter==='ai_generated'?'AI-generated':activeResultFilter==='offline'?'offline-synchronised':'published CBT')+' results have been saved yet. Complete and submit a practice session to see its result here.</div>';return;}
 const recent=filtered.slice(0,50);
 $('attemptList').innerHTML=recent.map(a=>{
  const type=resultType(a),label=type==='ai_generated'?'AI-generated practice':type==='offline'?'Offline synced':'Published CBT';
  return '<article class="attempt"><div class="attempt-top"><strong>'+esc(a.exam)+' · '+esc(a.subject||'Practice')+'</strong><span class="pct">'+Math.round(Number(a.percentage??(a.total?100*a.score/a.total:0)))+'%</span></div><p>'+esc(date(a.completed_at||a.created_at))+' · '+Number(a.score||0)+'/'+Number(a.total||0)+' correct'+(a.duration_seconds!=null?' · '+Math.floor(a.duration_seconds/60)+'m '+(a.duration_seconds%60)+'s':'')+'</p><p><span class="pill">'+label+'</span></p><button type="button" data-attempt="'+esc(a.id)+'">Review answers</button></article>';
 }).join('')+(filtered.length>50?'<p class="muted">Showing the 50 most recent matching attempts.</p>':'');
 document.querySelectorAll('[data-attempt]').forEach(b=>b.addEventListener('click',()=>loadReview(b.dataset.attempt)));
}
async function init(){
 try{
  await acceptCentralSession(db);
  $('attemptList').textContent='Connecting securely to your saved results…';
  const sessionResult=await Promise.race([
   db.auth.getSession(),
   new Promise((_,reject)=>setTimeout(()=>reject(new Error('Your secure session is taking too long. Please sign in again and refresh this page.')),12000))
  ]);
  if(sessionResult.error)throw sessionResult.error;
  const user=sessionResult.data?.session?.user;
  if(!user){window.__ORYNQIA_RESULTS_READY=true;const returnUrl=location.origin+location.pathname+location.search;location.replace('https://one.orynqia.name.ng/auth.html?return='+encodeURIComponent(returnUrl));return;}
  activeUserId=user.id;
  $('attemptList').textContent='Loading your saved attempts…';
  const resultQuery=await Promise.race([
   db.from('practice_attempts').select('id,exam,subject,score,total,percentage,created_at,practice_mode,duration_seconds,settings,started_at,completed_at').eq('user_id',user.id).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(500),
   new Promise((_,reject)=>setTimeout(()=>reject(new Error('Your results request timed out. Please refresh to retry.')),15000))
  ]);
  if(resultQuery.error)throw resultQuery.error;
  attempts=resultQuery.data||[];
  window.__ORYNQIA_RESULTS_READY=true;
  $('totalAttempts').textContent=attempts.length;
  $('averageScore').textContent=attempts.length?Math.round(attempts.reduce((n,a)=>n+Number(a.percentage??(a.total?100*a.score/a.total:0)),0)/attempts.length)+'%':'0%';
  $('bestScore').textContent=attempts.length?Math.max(...attempts.map(a=>Number(a.percentage??(a.total?100*a.score/a.total:0))))+'%':'0%';
  $('questionsDone').textContent=attempts.reduce((n,a)=>n+Number(a.total||0),0);
  if(!attempts.length){$('attemptList').innerHTML='<div class="empty">No saved attempts were found for this signed-in account. If you just completed a test, refresh once to sync the latest result.</div>';$('insightSummary').textContent='Complete your first practice test to unlock personal learning insights.';return;}
  renderAttemptList();
  document.querySelectorAll('[data-result-filter]').forEach(b=>b.addEventListener('click',()=>{
   activeResultFilter=b.dataset.resultFilter||'all';
   document.querySelectorAll('[data-result-filter]').forEach(x=>{const active=x.dataset.resultFilter===activeResultFilter;x.classList.toggle('primary',active);x.setAttribute('aria-pressed',String(active));});
   renderAttemptList();
  }));
  await loadLearningInsights(user.id);
 }catch(e){window.__ORYNQIA_RESULTS_READY=true;$('attemptList').innerHTML='<div class="empty">Could not load your results: '+esc(e.message||'Please refresh and try again.')+' <button type="button" id="retryResults">Retry loading results</button></div>'; $('totalAttempts').textContent='—';$('averageScore').textContent='—';$('bestScore').textContent='—';$('questionsDone').textContent='—';$('insightSummary').textContent='Learning insights are temporarily unavailable. Your saved attempts have not been changed.';$('retryResults')?.addEventListener('click',()=>location.reload());}
}
async function loadLearningInsights(userId){
 const summary=$('insightSummary'),subjects=$('subjectInsights'),weekly=$('weeklyInsights');
 try{
  if(!attempts.length){summary.textContent='Complete a practice test to unlock your personal learning insights.';return;}
  const rows=[];
  for(let from=0; ;from+=1000){
   const {data,error}=await db.from('practice_attempt_answers').select('attempt_id,question_order,subject,is_correct,created_at').eq('user_id',userId).order('attempt_id',{ascending:true}).order('question_order',{ascending:true}).range(from,from+999);
   if(error)throw error;
   const batch=data||[];rows.push(...batch);
   if(batch.length<1000)break;
  }
  if(!rows.length){summary.textContent='Your scores are saved, but detailed answer records are not yet available for these attempts. New CBT sessions will provide subject-level insights.';return;}
  const bySubject=new Map();
  for(const r of rows){
   const name=String(r.subject||'Uncategorised').trim()||'Uncategorised';
   const s=bySubject.get(name)||{total:0,correct:0};
   s.total++;if(r.is_correct===true)s.correct++;bySubject.set(name,s);
  }
  const ranked=[...bySubject.entries()].map(([name,s])=>({name,...s,pct:Math.round(100*s.correct/Math.max(1,s.total))})).sort((a,b)=>a.pct-b.pct||b.total-a.total);
  const answered=rows.length,correct=rows.filter(r=>r.is_correct===true).length,accuracy=Math.round(100*correct/Math.max(1,answered));
  const lowest=ranked.find(s=>s.total>=3)||ranked[0];
  summary.innerHTML='<div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center"><div><strong style="font-size:1.8rem;color:#83baff">'+accuracy+'%</strong><div class="muted">Accuracy across '+answered+' saved answers</div></div><div><strong style="font-size:1.8rem;color:#83baff">'+ranked.length+'</strong><div class="muted">Subjects with recorded answers</div></div><div><strong style="font-size:1.8rem;color:#83baff">'+correct+'</strong><div class="muted">Correct answers</div></div></div>'+(lowest?'<p class="muted" style="margin:12px 0 0">Suggested focus: <b style="color:#fff">'+esc(lowest.name)+'</b> ('+lowest.pct+'% from '+lowest.total+' recorded answers). '+(lowest.total<3?'Practise more questions before treating this as a reliable weakness.':'Review explanations and practise this subject again.')+'</p>':'');
  subjects.innerHTML=ranked.map(s=>'<div style="padding:12px;border:1px solid #263657;border-radius:11px;background:#101d37"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b>'+esc(s.name)+'</b><span class="pct">'+s.pct+'% · '+s.correct+'/'+s.total+'</span></div><div style="height:8px;background:#263657;border-radius:20px;overflow:hidden;margin-top:9px"><div style="height:100%;width:'+s.pct+'%;background:'+(s.pct<50?'#ff9098':s.pct<70?'#f4c56a':'#72e5b2')+'"></div></div></div>').join('');
  const trendNow=Date.now(),recentStart=trendNow-14*86400000,priorStart=trendNow-28*86400000;
  const trendMap=new Map();
  for(const r of rows){
   const stamp=Date.parse(r.created_at||'');if(!Number.isFinite(stamp))continue;
   const name=String(r.subject||'Uncategorised').trim()||'Uncategorised';
   if(stamp<priorStart||stamp>trendNow)continue;
   const t=trendMap.get(name)||{recentTotal:0,recentCorrect:0,priorTotal:0,priorCorrect:0};
   if(stamp>=recentStart){t.recentTotal++;if(r.is_correct===true)t.recentCorrect++;}
   else{t.priorTotal++;if(r.is_correct===true)t.priorCorrect++;}
   trendMap.set(name,t);
  }
  const trendRows=[...trendMap.entries()].map(([name,t])=>({...t,name,recentPct:t.recentTotal?Math.round(100*t.recentCorrect/t.recentTotal):null,priorPct:t.priorTotal?Math.round(100*t.priorCorrect/t.priorTotal):null})).filter(t=>t.recentTotal||t.priorTotal).sort((a,b)=>(b.recentTotal+b.priorTotal)-(a.recentTotal+a.priorTotal));
  const trendHtml='<section style="margin:0 0 18px"><h3 style="font-size:1rem;margin:0 0 7px">Subject accuracy trend · last 28 days</h3><p class="muted" style="font-size:.8rem;margin:0 0 10px">Compares the latest 14 days with the preceding 14 days using saved answer records. A direction is shown only when both periods have at least 3 answers.</p>'+(!trendRows.length?'<p class="muted">No dated answer records are available for this comparison yet.</p>':trendRows.map(t=>{const reliable=t.recentTotal>=3&&t.priorTotal>=3,delta=reliable?t.recentPct-t.priorPct:null;const direction=!reliable?'Not enough data':delta>0?'Improving':delta<0?'Needs attention':'Steady';const tone=!reliable?'#9eacc7':delta>0?'#72e5b2':delta<0?'#ffb0b5':'#83baff';return '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 12px;margin:7px 0;border:1px solid #263657;border-radius:10px;background:#101d37"><div><b>'+esc(t.name)+'</b><div class="muted" style="font-size:.76rem;margin-top:3px">Previous: '+(t.priorPct===null?'—':t.priorPct+'%')+' ('+t.priorTotal+') · Recent: '+(t.recentPct===null?'—':t.recentPct+'%')+' ('+t.recentTotal+')</div></div><b style="color:'+tone+'">'+(reliable?(delta>0?'+':'')+delta+' percentage points · ':'')+direction+'</b></div>';}).join(''))+'</section>';
  const days=[];const today=new Date();today.setHours(0,0,0,0);
  for(let i=6;i>=0;i--){const d=new Date(today);d.setDate(today.getDate()-i);const key=d.toLocaleDateString();const n=attempts.filter(a=>{const dt=new Date(a.completed_at||a.created_at);return !Number.isNaN(dt.getTime())&&dt.toLocaleDateString()===key}).length;days.push({label:d.toLocaleDateString(undefined,{weekday:'short'}),n});}
  weekly.innerHTML=trendHtml+'<h3 style="font-size:1rem;margin:0 0 10px">Practice consistency · last 7 days</h3><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px">'+days.map(d=>'<div style="text-align:center;padding:9px 3px;background:#101d37;border:1px solid #263657;border-radius:9px"><b style="display:block;color:#83baff;font-size:1.1rem">'+d.n+'</b><small class="muted">'+d.label+'</small></div>').join('')+'</div><p class="muted" style="font-size:.8rem;margin:9px 0 0">Counts completed sessions, not time spent studying.</p>';
 }catch(e){summary.textContent='Learning insights could not be calculated right now. Your saved attempts are still available below. '+(e.message||'');}
}

function csvCell(value){let v=String(value??'');if(/^[=+@-]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';}
function exportAttemptsCsv(){
 const status=$('exportStatus');
 if(!attempts.length){status.textContent='There are no saved attempts to export yet.';return;}
 const headers=['Completed at','Exam','Subject','Practice mode','Score','Total questions','Percentage','Duration seconds','Attempt ID'];
 const rows=attempts.map(a=>[a.completed_at||a.created_at,a.exam,a.subject,a.practice_mode||'CBT',a.score,a.total,Math.round(Number(a.percentage??(a.total?100*a.score/a.total:0))),a.duration_seconds,a.id]);
 const csv=String.fromCharCode(65279)+[headers,...rows].map(row=>row.map(csvCell).join(',')).join(String.fromCharCode(13,10));
 const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}),url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download='orynqia-practice-results-'+new Date().toISOString().slice(0,10)+'.csv';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 status.textContent='Exported '+attempts.length+' saved attempts. Keep this file private because it contains your personal study history.';
}
$('exportCsv').addEventListener('click',exportAttemptsCsv);
$('printReport').addEventListener('click',()=>{if(!attempts.length){$('exportStatus').textContent='Complete a practice test before generating a report.';return;}window.print();});
async function loadReview(id){
 const requestId=++reviewRequest;
 const attempt=attempts.find(a=>a.id===id);
 if(!attempt||!activeUserId)return;
 $('reviewContent').textContent='Loading your complete answer review…';
 try{
  const data=[];
  for(let from=0; ;from+=500){
   const {data:batch,error}=await db.from('practice_attempt_answers').select('question_order,question_text,subject,question_year,options,selected_option,correct_option,is_correct,explanation').eq('user_id',activeUserId).eq('attempt_id',id).order('question_order',{ascending:true}).range(from,from+499);
   if(error)throw error;
   if(requestId!==reviewRequest)return;
   const rows=batch||[];data.push(...rows);
   if(rows.length<500)break;
  }
  if(requestId!==reviewRequest)return;
  if(!data.length){
   $('reviewContent').innerHTML='<div class="empty">No detailed answer records are available for this attempt. The score is still saved, but older or device-only attempts may not have synced their answer details yet. If this attempt was made on another device, open that device while online and use “Sync saved attempts” in CBT practice.</div>';
   return;
  }
  const correctCount=data.filter(a=>a.is_correct===true).length;
  $('reviewContent').innerHTML='<p class="muted">'+esc(attempt.exam)+' · '+esc(attempt.subject||'')+' · '+esc(date(attempt.completed_at||attempt.created_at))+'</p><p class="muted">'+data.length+' answer record(s) · '+correctCount+' correct</p>'+data.map(a=>{
   const opts=Array.isArray(a.options)?a.options:[];
   const selected=a.selected_option===null||a.selected_option===undefined?null:Number(a.selected_option);
   const correctIndex=Number(a.correct_option);
   const chosen=selected===null?'Not answered':(opts[selected]??'Option unavailable');
   const correct=Number.isInteger(correctIndex)?(opts[correctIndex]??'Option unavailable'):'Correct option unavailable';
   const correctLabel=Number.isInteger(correctIndex)&&correctIndex>=0&&correctIndex<26?String.fromCharCode(65+correctIndex):'—';
   return '<article class="review"><strong>'+Number(a.question_order)+'. '+esc(a.question_text)+'</strong><p class="'+(a.is_correct?'correct':'wrong')+'">'+(a.is_correct?'Correct':selected===null?'Not answered':'Incorrect')+'</p><p>Your answer: '+esc(chosen)+'</p><p class="correct">Correct answer: '+correctLabel+'. '+esc(correct)+'</p><div class="explain"><strong>Explanation:</strong> '+esc(a.explanation||'No explanation has been added.')+'</div></article>';
  }).join('');
  $('reviewPanel').scrollIntoView({behavior:'smooth',block:'start'});
 }catch(e){
  if(requestId!==reviewRequest)return;
  $('reviewContent').innerHTML='<div class="empty">Could not load this answer review: '+esc(e.message||'Please try again.')+' <button type="button" id="retryAnswerReview">Retry</button></div>';
  $('retryAnswerReview')?.addEventListener('click',()=>loadReview(id));
 }
}
$('logout').addEventListener('click',async()=>{await db.auth.signOut();location.href='./auth.html';});
init();
}
bootResults();
