/* CLOVEN AI workspace controls. Navigation is independent of the AI module/CDN. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const hub=$('cloven-features');
 function activePanel(name,button){
  const panel=$('panel-'+name);if(!panel)return false;
  $('newChatWelcome')?.setAttribute('hidden','');
  $('clovenWelcome')?.setAttribute('hidden','');
  const modeLanding=$('modeLanding');if(modeLanding){modeLanding.hidden=true;modeLanding.style.display='none';}
  document.querySelectorAll('.tool-panel').forEach(p=>{if(p!==panel){p.hidden=true;p.style.display='none';}else{p.hidden=false;p.style.display='block';}});
  const composer=$('composerArea');if(composer)composer.style.display=name==='recents'?'block':'none';
  if(hub){hub.style.display='block';hub.style.visibility='visible';hub.style.opacity='1';}
  document.querySelectorAll('.tool-panel').forEach(p=>{p.classList.toggle('active',p===panel);p.hidden=p!==panel;p.style.display=p===panel?'block':'none';p.setAttribute('aria-hidden',p===panel?'false':'true');});
  document.querySelectorAll('.side-link[data-panel]').forEach(b=>{b.classList.toggle('active',b===button);if(b!==button)b.setAttribute('aria-current','false');else b.setAttribute('aria-current','page');});
  panel.style.display='block';panel.style.visibility='visible';panel.style.opacity='1';
  if(name==='recents')moveRecentList(panel);
  if(name==='saved')renderSaved();
  panel.scrollIntoView({behavior:'smooth',block:'start'});
  return true;
 }
 function moveRecentList(panel){
  const dest=$('recentConversationsPanel');if(!dest)return;
  const toolbar=document.querySelector('.recent-toolbar');const recent=$('recentConversations');
  if(toolbar&&toolbar.parentElement!==dest)dest.appendChild(toolbar);
  if(recent&&recent.parentElement!==dest)dest.appendChild(recent);
  if(recent&&!recent.children.length){const p=document.createElement('p');p.className='recent-empty';p.textContent='No recent conversations yet. Start a CLOVEN AI chat first.';recent.append(p);}
 }
 document.addEventListener('click',function(e){
  const modeButton=e.target.closest('[data-mode]');
  if(!modeButton)return;
  const mode=modeButton.getAttribute('data-mode');
  const landing=$('modeLanding');
  const welcome=$('clovenWelcome');
  document.querySelectorAll('.tool-panel').forEach(p=>{p.classList.remove('active');p.hidden=true;p.style.display='none';p.setAttribute('aria-hidden','true');});
  if(welcome)welcome.hidden=true;
  if(typeof window.activateClovenMode==='function'){
    try{window.activateClovenMode(mode);}catch(err){console.error('CLOVEN mode activation failed:',err);}
  }
  if(landing){landing.hidden=false;landing.style.removeProperty('display');landing.style.visibility='visible';}
  document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b===modeButton));
  const composer=$('composerArea');if(composer)composer.style.display='block';
  e.preventDefault();e.stopImmediatePropagation();
 },true);
 document.addEventListener('click',function(e){
  const b=e.target.closest('[data-panel],#openRecents');if(!b)return;
  const name=b.id==='openRecents'?'recents':b.getAttribute('data-panel');
  if(!name)return;
  if(activePanel(name,b)){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.matches('#dictWord')){e.preventDefault();$('dictSearch')?.click();}});
 function installFallbackTools(){
 const userId=(()=>{
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.includes('mekiuquhbnorwigijsqa')&&k.endsWith('-auth-token')){const v=JSON.parse(localStorage.getItem(k)||'null');const x=v?.currentSession||v; if(x?.user?.id)return x.user.id;}}}catch{}
  return 'guest';
 })();
 const safeRead=(key)=>{try{const x=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(x)?x:[]}catch{return[]}};
 const safeWrite=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
 const vocabKey='cloven-vocabulary-'+userId,projectKey='cloven-projects-'+userId,savedKey='cloven-saved-'+userId;
 function make(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
 function action(label,fn){const b=make('button','tool-button alt',label);b.type='button';b.addEventListener('click',fn);return b;}
 function speak(text){if(!('speechSynthesis'in window)){alert('Speech playback is not supported in this browser.');return;}window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.rate=.88;window.speechSynthesis.speak(u);}
 async function dictionaryLookup(){
  const input=$('dictWord'),out=$('dictResult'),btn=$('dictSearch');if(!input||!out)return;
  const word=input.value.trim();out.hidden=false;out.replaceChildren();
  if(!/^[a-zA-Z][a-zA-Z'-]{0,59}$/.test(word)){out.textContent='Enter one English word using letters, apostrophes or hyphens.';return;}
  const loading=make('p','dictionary-loading','Looking up “'+word+'”…');out.append(loading);if(btn)btn.disabled=true;
  try{
   const response=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(word),{headers:{Accept:'application/json'}});
   const data=await response.json();if(!response.ok||!Array.isArray(data)||!data.length)throw new Error(data?.message||'No dictionary entry found. Check the spelling.');
   out.replaceChildren();
   data.forEach(entry=>{
    const card=make('article','dictionary-entry');const head=make('div','dictionary-word-heading');head.append(make('h3','',entry.word),action('🔊 Pronounce',()=>speak(entry.word)));card.append(head);
    if(entry.phonetic)card.append(make('p','dictionary-phonetic',entry.phonetic));
    (entry.phonetics||[]).forEach(p=>{if(p.text)card.append(make('span','dictionary-phonetic',p.text+' '));if(p.audio){const play=action('▶ Play recording',()=>{const a=new Audio(p.audio);a.play().catch(()=>speak(entry.word));});card.append(play);}});
    (entry.meanings||[]).forEach(meaning=>{const sec=make('section','dictionary-meaning');sec.append(make('h4','',meaning.partOfSpeech));(meaning.definitions||[]).slice(0,8).forEach((d,i)=>{sec.append(make('p','',(i+1)+'. '+d.definition));if(d.example)sec.append(make('blockquote','dictionary-example','“'+d.example+'”'),action('🔊 Hear example',()=>speak(d.example)));});if(meaning.synonyms?.length)sec.append(make('p','dictionary-related','Synonyms: '+meaning.synonyms.slice(0,16).join(', ')));if(meaning.antonyms?.length)sec.append(make('p','dictionary-related','Antonyms: '+meaning.antonyms.slice(0,16).join(', ')));card.append(sec);});
    const save=action('☆ Save word',()=>{const items=safeRead(vocabKey);if(!items.some(x=>String(x.word).toLowerCase()===entry.word.toLowerCase()))items.unshift({word:entry.word,entry,savedAt:new Date().toISOString()});if(safeWrite(vocabKey,items.slice(0,200))){save.textContent='✓ Saved';renderSaved();}});card.append(save);out.append(card);
   });
  }catch(err){out.replaceChildren(make('p','dictionary-error',err.message||'Dictionary lookup failed. Check your connection and try again.'));}
  finally{if(btn)btn.disabled=false;}
 }
 $('dictSearch')?.addEventListener('click',dictionaryLookup);
 $('dictWordOfDay')?.addEventListener('click',()=>{const words=['resilient','curious','eloquent','meticulous','perseverance','abundant','concise','integrity'];$('dictWord').value=words[new Date().getDate()%words.length];dictionaryLookup();});
 $('dictClear')?.addEventListener('click',()=>{if($('dictWord'))$('dictWord').value='';if($('dictResult')){$('dictResult').replaceChildren();$('dictResult').hidden=true;}window.speechSynthesis?.cancel();});
 function renderProjects(){
  const list=$('projectList');if(!list)return;const items=safeRead(projectKey);list.replaceChildren();
  if(!items.length){list.append(make('p','','No projects yet. Create one to get started.'));return;}
  items.forEach((item,index)=>{const row=make('div','tool-item');row.append(make('strong','',item.name||'Untitled project'));const del=action('Delete',()=>{const next=safeRead(projectKey);next.splice(index,1);safeWrite(projectKey,next);renderProjects();});row.append(del);list.append(row);});
 }
 function createProject(){const input=$('projectName');const name=input?.value.trim();if(!name){if(input)input.focus();return;}const items=safeRead(projectKey);items.unshift({name,createdAt:new Date().toISOString()});if(safeWrite(projectKey,items)){input.value='';renderProjects();}}
 $('projectCreate')?.addEventListener('click',createProject);
 $('projectName')?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();createProject();}});
 function examPlan(subject){
  const exam=$('examChoice')?.value||'your examination';const out=$('examPlanResult')||(()=>{const n=make('div','tool-result');n.id='examPlanResult';$('panel-exams')?.append(n);return n;})();
  out.hidden=false;out.replaceChildren();
  const h=make('h3','',exam+' study starter'+(subject?' — '+subject:''));const p=make('p','','Use this as a starting plan, then ask CLOVEN AI to personalise it to your exam date and available study hours.');
  const list=make('ol','');['Review the syllabus and identify the topics you find difficult.','Study one topic at a time and write short notes in your own words.','Practise questions from a trusted source and review every mistake.','Revise key ideas regularly and take timed practice sessions.'].forEach(x=>list.append(make('li','',x)));
  const note=make('p','','Note: this is a study-planning guide, not a verified past-question or CBT bank.');
  const ask=action('Ask CLOVEN to personalise this plan',()=>{const msg=$('message');if(msg){msg.value='Create a personalised '+exam+' study plan'+(subject?' for '+subject:'')+'. Ask me about my exam date, subjects and available study hours.';$('chatForm')?.requestSubmit();}else out.append(make('p','','Sign in and open the chat workspace to request a personalised plan.'));});
  out.append(h,p,list,note,ask);
 }
 $('examStart')?.addEventListener('click',()=>examPlan(''));
 document.querySelectorAll('[data-exam-subject]').forEach(b=>b.addEventListener('click',()=>examPlan(b.getAttribute('data-exam-subject'))));
 function show(id,value){const el=$(id);if(el){el.hidden=false;el.textContent=value;}}
 // Small, non-eval expression parser for the calculator.
 function calculate(source){
  const tokens=source.toLowerCase().match(/(?:\d+(?:\.\d*)?|\.\d+)|pi|e|sqrt|sin|cos|tan|log|ln|abs|[()+\-*/%^]/g);
  if(!tokens||tokens.join('')!==source.toLowerCase().replace(/\s+/g,''))throw Error('Use numbers, brackets and supported operators/functions only.');
  let i=0;const peek=()=>tokens[i],take=()=>tokens[i++];
  function primary(){const t=take();if(t==='+' )return unary();if(t==='-')return -unary();if(t==='('){const v=expr();if(take()!==')')throw Error('Missing closing bracket.');return v;}if(t==='pi')return Math.PI;if(t==='e')return Math.E;if(['sqrt','sin','cos','tan','log','ln','abs'].includes(t)){if(take()!=='(')throw Error('Put brackets after '+t+'.');const v=expr();if(take()!==')')throw Error('Missing function bracket.');const n=({sqrt:Math.sqrt,sin:x=>Math.sin(x*Math.PI/180),cos:x=>Math.cos(x*Math.PI/180),tan:x=>Math.tan(x*Math.PI/180),log:Math.log10,ln:Math.log,abs:Math.abs})[t](v);if(!Number.isFinite(n))throw Error('That operation has no real finite result.');return n;}const n=Number(t);if(!Number.isFinite(n))throw Error('Invalid number or expression.');return n;}
  function power(){let v=primary();if(peek()==='^'){take();v=Math.pow(v,power());}return v;}
  function unary(){return power();}
  function term(){let v=unary();while(['*','/','%'].includes(peek())){const op=take(),r=unary();v=op==='*'?v*r:op==='/'?v/r:v%r;}return v;}
  function expr(){let v=term();while(peek()==='+'||peek()==='-'){const op=take(),r=term();v=op==='+'?v+r:v-r;}return v;}
  const result=expr();if(i!==tokens.length)throw Error('Check the expression near “'+tokens[i]+'”.');if(!Number.isFinite(result))throw Error('Result is not a finite number.');return result;
 }
 $('calcRun')?.addEventListener('click',()=>{const raw=$('calcInput')?.value.trim()||'';if(!raw){show('calcResult','Enter a calculation.');return;}try{show('calcResult','Result: '+calculate(raw));}catch(e){show('calcResult',e.message);}});
 $('calcInput')?.addEventListener('keydown',e=>{if(e.key==='Enter')$('calcRun')?.click();});
 const conversions={'km-mi':v=>v*.621371,'mi-km':v=>v/.621371,'kg-lb':v=>v*2.2046226218,'lb-kg':v=>v/2.2046226218,'c-f':v=>v*9/5+32,'f-c':v=>(v-32)*5/9,'m-cm':v=>v*100,'cm-m':v=>v/100};
 $('unitRun')?.addEventListener('click',()=>{const raw=$('unitValue')?.value||'',v=Number(raw),type=$('unitType')?.value;if(raw===''||!Number.isFinite(v)){show('unitResult','Enter a valid number.');return;}show('unitResult','Converted value: '+Number(conversions[type](v).toFixed(6)));});
 $('percentRun')?.addEventListener('click',()=>{const ar=$('percentA')?.value||'',br=$('percentB')?.value||'';if(ar===''||br===''){show('percentResult','Enter both values.');return;}const a=Number(ar),b=Number(br);if(!Number.isFinite(a)||!Number.isFinite(b)){show('percentResult','Enter valid numbers.');return;}show('percentResult',a+'% of '+b+' = '+(a/100*b));});
 let remaining=25*60,timer=null;
 function paintTimer(){const m=String(Math.floor(remaining/60)).padStart(2,'0'),s=String(remaining%60).padStart(2,'0');if($('timerDisplay'))$('timerDisplay').textContent=m+':'+s;}
 $('timerStart')?.addEventListener('click',()=>{if(timer)return;if(remaining<=0){remaining=Math.max(1,Math.min(180,Number($('timerMinutes')?.value)||25))*60;}if($('timerStatus'))$('timerStatus').textContent='Focus session in progress. Keep going!';timer=setInterval(()=>{remaining--;paintTimer();if(remaining<=0){clearInterval(timer);timer=null;if($('timerStatus'))$('timerStatus').textContent='Session complete. Well done!';}},1000);});
 $('timerPause')?.addEventListener('click',()=>{if(timer){clearInterval(timer);timer=null;if($('timerStatus'))$('timerStatus').textContent='Timer paused.';}});
 $('timerReset')?.addEventListener('click',()=>{if(timer){clearInterval(timer);timer=null;}remaining=Math.max(1,Math.min(180,Number($('timerMinutes')?.value)||25))*60;paintTimer();if($('timerStatus'))$('timerStatus').textContent='Timer reset. Ready when you are.';});
 $('timerMinutes')?.addEventListener('change',()=>{if(!timer){remaining=Math.max(1,Math.min(180,Number($('timerMinutes').value)||25))*60;paintTimer();}});
 function renderSaved(){
  const exp=$('savedExplanationList'),words=$('savedVocabularyList');
  if(exp){const items=safeRead(savedKey);exp.replaceChildren();if(!items.length)exp.append(make('p','','No saved explanations yet. Use “Save explanation” under an AI response.'));items.forEach((item,index)=>{const row=make('div','tool-item');row.append(make('p','',item.text||'Saved explanation'));const del=action('Delete',()=>{const a=safeRead(savedKey);a.splice(index,1);safeWrite(savedKey,a);renderSaved();});row.append(del);exp.append(row);});}
  if(words){const items=safeRead(vocabKey);words.replaceChildren();if(!items.length)words.append(make('p','','No saved vocabulary yet. Look up and save a word in Dictionary & English.'));items.forEach((item,index)=>{const row=make('div','tool-item');row.append(make('strong','',item.word||'Word'));row.append(action('🔊 Pronounce',()=>speak(item.word||'')));row.append(action('Delete',()=>{const a=safeRead(vocabKey);a.splice(index,1);safeWrite(vocabKey,a);renderSaved();}));words.append(row);});}
 }
 renderProjects();renderSaved();paintTimer();
 }
 setTimeout(function(){if(!window.__clovenCoreReady)installFallbackTools();},16000);
})();