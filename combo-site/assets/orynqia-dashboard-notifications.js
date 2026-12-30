(function(){
'use strict';
if(window.__ORYNQIA_DASHBOARD_NOTIFICATIONS__)return;
window.__ORYNQIA_DASHBOARD_NOTIFICATIONS__=true;
const SUPABASE_URL='https://mekiuquhbnorwigijsqa.supabase.co';
const SUPABASE_KEY='sb_publishable_9hi8b3lyf-V3XGnJRa0u2g_UWiLNOsF';
const host=location.hostname.toLowerCase();
const path=location.pathname.toLowerCase();
function dashboardCode(){
 if(host.startsWith('clovenai-dashboard.'))return 'cloven';
 if(host.startsWith('students.'))return 'students';
 if(host.startsWith('atlas-dashboard.'))return 'atlas';
 if(host.startsWith('ajoora-dashboard.'))return 'ajoora';
 if(host.startsWith('pay.'))return 'pay';
 if(host.startsWith('wallet.'))return 'wallet';
 if(host.startsWith('vendor.'))return 'vendor';
 if(host.startsWith('courier.'))return 'courier';
 if(host.startsWith('tutor.'))return 'tutor';
 if(host.startsWith('business-centre.')||host.startsWith('business-admin.'))return 'business';
 if(path.includes('ajoora-dashboard'))return 'ajoora';
 if(path.includes('atlas-dashboard'))return 'atlas';
 if(path.includes('courier-dashboard'))return 'courier';
 if(path.includes('tutor-dashboard'))return 'tutor';
 if(path.includes('vendor-dashboard'))return 'vendor';
 if(path.includes('business-centre')||path.includes('business-admin'))return 'business';
 if(path.includes('ecosystem-dashboard')||path.includes('/admin.html'))return 'ecosystem';
 return 'students';
}
function loadSdk(){
 if(window.supabase&&typeof window.supabase.createClient==='function')return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const urls=['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js','https://unpkg.com/@supabase/supabase-js@2/dist/umd/supabase.js'];
  let index=0;
  const next=()=>{
   if(index>=urls.length){reject(new Error('Could not load secure notifications library.'));return;}
   const script=document.createElement('script');script.src=urls[index++];script.async=true;
   const timer=setTimeout(()=>{script.remove();next();},10000);
   script.onload=()=>{clearTimeout(timer);if(window.supabase&&typeof window.supabase.createClient==='function')resolve();else next();};
   script.onerror=()=>{clearTimeout(timer);script.remove();next();};
   document.head.appendChild(script);
  };next();
 });
}
function safeUrl(value){
 if(!value)return '';
 try{const url=new URL(value,location.origin);const h=url.hostname.toLowerCase();return url.protocol==='https:'&&(h==='orynqia.name.ng'||h.endsWith('.orynqia.name.ng'))?url.href:'';}catch{return '';}
}
function makeUi(){
 if(document.getElementById('orynqiaDashboardNotifications'))return;
 const style=document.createElement('style');
 style.textContent=`
 #orynqiaDashboardNotifyButton{position:fixed;z-index:10030;right:20px;top:18px;border:1px solid #d8e6e8;border-radius:999px;background:rgba(255,255,255,.96);color:#173b40;box-shadow:0 8px 28px #173b401c;padding:10px 14px;font:700 14px system-ui;cursor:pointer}
 #orynqiaDashboardNotifyBadge{display:inline-grid;place-items:center;min-width:19px;height:19px;margin-left:5px;border-radius:20px;background:#e84b67;color:#fff;font-size:11px}
 #orynqiaDashboardNotifyBadge[hidden]{display:none}
 #orynqiaDashboardNotifications{position:fixed;z-index:10031;right:18px;top:68px;width:min(460px,calc(100vw - 24px));max-height:min(82vh,760px);overflow:auto;background:#fff;color:#1b3038;border:1px solid #dce8e9;border-radius:20px;box-shadow:0 24px 75px #102b3b38;overscroll-behavior:contain}
 #orynqiaDashboardNotifications[hidden]{display:none}
 #orynqiaDashboardNotifications .odn-head{position:sticky;top:0;background:linear-gradient(110deg,#fff 0%,#f4fbfa 100%);padding:16px;border-bottom:1px solid #e7eeee;display:flex;align-items:center;justify-content:space-between;gap:12px}
 #orynqiaDashboardNotifications .odn-title{font-size:15px;font-weight:850}
 #orynqiaDashboardNotifications .odn-sub{font-size:12px;color:#71838a;margin-top:4px}
 #orynqiaDashboardNotifications .odn-readall{border:0;border-radius:10px;padding:9px 11px;background:#e7f6f1;color:#176c5b;font-weight:800;cursor:pointer}
 #orynqiaDashboardNotifications .odn-list{padding:12px;display:grid;gap:9px}
 #orynqiaDashboardNotifications .odn-item{width:100%;text-align:left;border:1px solid #e4ecec;border-radius:14px;padding:13px;background:#fff;color:#21363d;display:grid;gap:7px;cursor:pointer}
 #orynqiaDashboardNotifications .odn-item.unread{border-color:#9bd8c7;background:#f5fcf9}
 #orynqiaDashboardNotifications .odn-item strong{font-size:13px}
 #orynqiaDashboardNotifications .odn-body{font-size:12px;line-height:1.6;white-space:pre-line;color:#50646b}
 #orynqiaDashboardNotifications .odn-date{font-size:10px;color:#819096}
 #orynqiaDashboardNotifications .odn-detail{font-size:13px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere;color:#354c55;border-top:1px solid #e8eeee;padding-top:10px}
 #orynqiaDashboardNotifications .odn-actions{display:flex;gap:8px;flex-wrap:wrap}
 #orynqiaDashboardNotifications .odn-action{border:0;border-radius:9px;padding:9px 12px;background:#e7f6f1;color:#176c5b;font-weight:800;cursor:pointer;text-decoration:none;font-size:12px}
 #orynqiaDashboardNotifications .odn-action.secondary{background:#f0f3f5;color:#425760}
 #orynqiaDashboardNotifications .odn-body{white-space:pre-wrap;overflow-wrap:anywhere}
 @media(max-width:560px){#orynqiaDashboardNotifyButton{top:10px;right:10px;padding:8px 11px}#orynqiaDashboardNotifications{right:8px;top:55px}}
 `;
 document.head.append(style);
 const button=document.createElement('button');button.id='orynqiaDashboardNotifyButton';button.type='button';button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','Open dashboard notifications');button.innerHTML='📣 Welcome &amp; updates <span id="orynqiaDashboardNotifyBadge" hidden>0</span>';
 const panel=document.createElement('aside');panel.id='orynqiaDashboardNotifications';panel.hidden=true;panel.setAttribute('aria-label','Dashboard notifications');
 panel.innerHTML='<div class="odn-head"><div><div class="odn-title">Welcome messages &amp; dashboard updates ✨</div><div class="odn-sub" id="odnSummary">Loading notifications…</div></div><button class="odn-readall" id="odnReadAll" type="button">Mark all read</button></div><div class="odn-list" id="odnList"><p class="odn-sub">Loading your updates…</p></div>';
 document.body.append(button,panel);
 return {button,panel,list:panel.querySelector('#odnList'),summary:panel.querySelector('#odnSummary'),badge:button.querySelector('#orynqiaDashboardNotifyBadge'),readAll:panel.querySelector('#odnReadAll')};
}
async function start(){
 if(!document.body)return;
 const ui=makeUi();if(!ui)return;
 ui.button.addEventListener('click',async()=>{ui.panel.hidden=!ui.panel.hidden;ui.button.setAttribute('aria-expanded',String(!ui.panel.hidden));if(!ui.panel.hidden)await refresh();});
 document.addEventListener('click',event=>{if(!ui.panel.hidden&&!ui.panel.contains(event.target)&&!ui.button.contains(event.target)){ui.panel.hidden=true;ui.button.setAttribute('aria-expanded','false');}});
 let client=null,user=null,rows=[];
 async function refreshBadgeOnly(){const unread=rows.filter(x=>!x.read_at).length;ui.badge.textContent=unread>99?'99+':String(unread);ui.badge.hidden=!unread;ui.summary.textContent=unread?unread+' unread · '+rows.length+' recent':'All caught up · '+rows.length+' recent';ui.readAll.disabled=!unread;}
 async function refresh(){
  if(!client||!user){ui.summary.textContent='Sign in to see your updates';ui.list.textContent='Please sign in through your ORYNQIA account to view notifications.';ui.readAll.disabled=true;ui.badge.hidden=true;return;}
  const code=dashboardCode();
  const [personalResult,announcementResult]=await Promise.all([
   client.from('dashboard_notifications').select('id,title,body,category,action_url,read_at,created_at').eq('user_id',user.id).eq('dashboard_code',code).order('created_at',{ascending:false}).limit(40),
   client.from('dashboard_announcements').select('id,dashboard_code,title,body,category,action_url,author_name,created_at').eq('active',true).order('created_at',{ascending:false}).limit(100)
  ]);
  if(personalResult.error||announcementResult.error){ui.summary.textContent='Updates temporarily unavailable';ui.list.textContent='We could not load your notifications. Please try again.';return;}
  const announcements=(announcementResult.data||[]).filter(x=>x.dashboard_code==='*'||x.dashboard_code===code);
  const ids=announcements.map(x=>x.id);let readMap=new Map();
  if(ids.length){const {data,error}=await client.from('dashboard_announcement_reads').select('announcement_id,read_at').eq('user_id',user.id).in('announcement_id',ids);if(error){ui.list.textContent='Announcement read status could not be loaded.';return;}readMap=new Map((data||[]).map(x=>[x.announcement_id,x.read_at]));}
  rows=[...(personalResult.data||[]).map(x=>({...x,kind:'personal'})),...announcements.map(x=>({...x,kind:'announcement',read_at:readMap.get(x.id)||null}))].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,60);
  const unread=rows.filter(x=>!x.read_at).length;
  ui.badge.textContent=unread>99?'99+':String(unread);ui.badge.hidden=!unread;
  refreshBadgeOnly();ui.list.replaceChildren();
  if(!rows.length){const empty=document.createElement('p');empty.className='odn-sub';empty.style.cssText='text-align:center;padding:22px;line-height:1.6';empty.textContent='You’re all caught up. New account, membership, service and admin updates will appear here.';ui.list.append(empty);return;}
  rows.forEach(item=>{
   const card=document.createElement('article');card.className='odn-item'+(item.read_at?'':' unread');
   const title=document.createElement('strong');title.textContent=item.title||'ORYNQIA update';
   const body=document.createElement('span');body.className='odn-body';const raw=String(item.body||'');body.textContent=raw.length>190?raw.slice(0,190).trimEnd()+'…':raw;
   const detail=document.createElement('div');detail.className='odn-detail';detail.hidden=true;detail.textContent=raw;
   const date=document.createElement('span');date.className='odn-date';date.textContent=(item.kind==='announcement'?(item.author_name||'ORYNQIA Admin')+' · ':'')+new Date(item.created_at).toLocaleString();
   const actions=document.createElement('div');actions.className='odn-actions';
   const open=document.createElement('button');open.type='button';open.className='odn-action';open.textContent='Read full message';
   const target=safeUrl(item.action_url);let link=null;
   if(target){link=document.createElement('a');link.className='odn-action secondary';link.href=target;link.textContent='Open service';}
   async function markRead(){
    if(item.read_at)return true;
    const now=new Date().toISOString();let error=null;
    if(item.kind==='announcement'){const result=await client.from('dashboard_announcement_reads').upsert({user_id:user.id,announcement_id:item.id,read_at:now},{onConflict:'user_id,announcement_id'});error=result.error;}
    else{const result=await client.from('dashboard_notifications').update({read_at:now}).eq('id',item.id).eq('user_id',user.id);error=result.error;}
    if(error){ui.summary.textContent='Could not mark this update as read. Please try again.';return false;}
    item.read_at=now;card.classList.remove('unread');return true;
   }
   open.addEventListener('click',async()=>{
    const ok=await markRead();if(!ok)return;
    detail.hidden=!detail.hidden;open.textContent=detail.hidden?'Read full message':'Show less';body.hidden=!detail.hidden;
    refreshBadgeOnly();
   });
   actions.append(open);if(link)actions.append(link);
   card.append(title,body,detail,date,actions);ui.list.append(card);
  });
 }
 ui.readAll.addEventListener('click',async()=>{
  if(!client||!user)return;
  const now=new Date().toISOString(),code=dashboardCode();
  const {error}=await client.from('dashboard_notifications').update({read_at:now}).eq('user_id',user.id).eq('dashboard_code',code).is('read_at',null);
  if(error){ui.summary.textContent='Could not mark personal notifications as read.';return;}
  const ids=rows.filter(x=>x.kind==='announcement'&&!x.read_at).map(x=>({user_id:user.id,announcement_id:x.id,read_at:now}));
  if(ids.length){const {error:readError}=await client.from('dashboard_announcement_reads').upsert(ids,{onConflict:'user_id,announcement_id'});if(readError){ui.summary.textContent='Some admin messages could not be marked as read.';await refresh();return;}}
  await refresh();
 });
 try{
  await loadSdk();
  client=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  const hash=new URLSearchParams(location.hash.startsWith('#')?location.hash.slice(1):location.hash);
  if(hash.get('access_token')&&hash.get('refresh_token')){await client.auth.setSession({access_token:hash.get('access_token'),refresh_token:hash.get('refresh_token')});}
  const result=await client.auth.getSession();user=result.data?.session?.user||null;
  if(!user){ui.summary.textContent='Sign in to see your updates';ui.list.textContent='Sign in through your ORYNQIA account to view updates.';ui.readAll.disabled=true;return;}
  await refresh();
  client.channel('dashboard-notifications-'+user.id+'-'+dashboardCode()).on('postgres_changes',{event:'INSERT',schema:'public',table:'dashboard_notifications',filter:'user_id=eq.'+user.id},refresh).subscribe();
  window.addEventListener('focus',refresh);
 }catch(error){ui.summary.textContent='Notifications could not start';ui.list.textContent=error?.message||'Please reload this page.';}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();