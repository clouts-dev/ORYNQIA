(()=>{'use strict';
// Shared visual system for every main ORYNQIA-domain page that loads this experience bundle.
// Public pages with a fully authored page theme must not receive the generic brand stylesheet
// after their own CSS: late-loading generic rules can override the page palette and text contrast.
const pageHasOwnTheme=location.hostname==='orynqia.name.ng'&&['/exams.html'].includes(location.pathname.toLowerCase());
if(location.hostname==='orynqia.name.ng'&&!pageHasOwnTheme&&!document.getElementById('orynqia-brand-system')){const l=document.createElement('link');l.id='orynqia-brand-system';l.rel='stylesheet';l.href='/assets/orynqia-brand-system.css?v=2';document.head.appendChild(l)}

// Wallet activation gate permanently removed. ORYNQIA services use ONE identity and product-specific entitlements.
const KEY='orynqia_tour_v2_homepage_seen';
const path=location.pathname.toLowerCase();
const isAI=/clovenai/.test(path);
const pageName=path.includes('textbooks')?'Textbook Library':path.includes('community')?'Student Community':path.includes('cbt')?'CBT Practice':path.includes('question-bank')?'Question Bank':path.includes('learn')?'Virtual Classroom':path.includes('admin')?'Admin Workspace':path.includes('pricing')?'Premium & Payments':path.includes('ecosystem')?'Ecosystem Directory':path.includes('dashboard')?'Student Dashboard':isAI?'CLOVEN AI':'ORYNQIA';
const isHome=path==='/'||path.endsWith('/index.html');
const steps=isHome?[
 ['Welcome to ORYNQIA','This is your learning and student-services home. This guide walks you through the homepage, dashboard shortcuts, learning tools and the wider ecosystem.'],
 ['Main navigation','Use Home to return here, Study to explore learning resources, Test for CBT practice, Past Questions for the question bank, Dashboard for your student workspace, Account for your profile and Ecosystem to discover connected services.'],
 ['Study and examination tools','Choose an examination and subject to prepare. Open CBT Practice for timed tests, Question Bank for topic and year-based practice, and Textbooks for study guides and formula resources.'],
 ['Quick Study Links','The Quick Study Links panel opens the Question Bank, PDF resources, CLOVEN AI, examination and admission news, scholarships and online learning.'],
 ['Your student account','Log in or register to access your dashboard, track your practice history, save learning progress, manage your account and see your available downloads.'],
 ['Premium membership','Open ORYNQIA Premium to review subscription benefits and prices. Premium-only downloads and features require an active, verified subscription.'],
 ['Discover the ecosystem','Explore student community, groups, virtual learning, campus marketplace, scholarships, opportunities, referrals, tutoring and campus delivery. Each service card opens its own page; availability labels tell you what is live or still in development.'],
 ['Homepage promotions and help','Use the promotion cards to jump to CBT, CLOVEN AI, Premium, the ecosystem, the founder page and student opportunities. The Help button reopens this guide whenever you need it.']
]:isAI?[
 ['Welcome to CLOVEN AI','Your academic assistant is designed to help you understand topics, practise and study more confidently.'],
 ['Choose your learning focus','Start with a subject or ask a clear question. Include your exam, topic and level for more relevant explanations.'],
 ['Use RECENTS','Open a saved chat from RECENTS. Use the × beside a chat to delete just that conversation, or Delete all to clear all your saved chats and their messages. These actions affect only your own account.'],
 ['Learn step by step','Ask follow-up questions, request examples and tell CLOVEN AI when you need a simpler explanation.'],
 ['Keep your study organised','Use the account and ORYNQIA dashboard links to return to your learning activity. Always review important answers against trusted learning materials.']
]:[
 ['Welcome to '+pageName,'This quick tour shows you the main areas and how to use this page. You can replay it any time from the Help button.'],
 ['Find your next action','Use the page navigation, links and main action buttons to open the feature you need. Read the labels and availability notes before starting.'],
 ['Scroll through the sections','ORYNQIA reveals key content as you move down the page. Use the progress line at the top to see how far you have explored.'],
 ['Save your progress','Sign in before saving practice attempts, joining groups, enrolling in classes or managing your account.'],
 ['Need help later?','Select Help → Take a tour whenever you want to see these instructions. You can close this guide at any time.']
];
const css=`
#orynqia-reading-progress{position:fixed;z-index:99990;left:0;top:0;height:3px;width:0;background:linear-gradient(90deg,#087bff,#26d7d0);box-shadow:0 0 12px #087bff66;pointer-events:none}
.orynqia-reveal{opacity:0;transform:translateY(18px);transition:opacity .65s ease,transform .65s cubic-bezier(.2,.7,.2,1)}
.orynqia-reveal.orynqia-visible{opacity:1;transform:none}
#orynqia-help-launch{position:fixed;right:20px;bottom:22px;z-index:99991;border:1px solid #0d2e49;background:#123b5d;color:#fff;border-radius:5px;padding:10px 14px;font:750 12px system-ui;box-shadow:0 5px 16px #102d4b24;cursor:pointer;display:flex;align-items:center;gap:8px}
#orynqia-help-launch:hover{background:#159b91;border-color:#159b91;transform:translateY(-1px)}
#orynqia-need-help-launch{display:none!important}
#orynqia-tour-backdrop{position:fixed;inset:0;z-index:99992;background:#020817a8;backdrop-filter:blur(5px);display:none;align-items:center;justify-content:center;padding:18px}
#orynqia-tour-backdrop.orynqia-open{display:flex}
#orynqia-tour-card{width:min(460px,100%);background:#09152b;color:#f3f7ff;border:1px solid #2a4e82;border-radius:20px;padding:23px;box-shadow:0 24px 80px #0009;font:15px/1.6 system-ui;position:relative}
#orynqia-tour-card .eyebrow{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#77b6ff;font-weight:900}
#orynqia-tour-card h2{font-size:23px;line-height:1.2;margin:10px 0}
#orynqia-tour-card p{color:#c4d4ec;margin:0 0 18px}
#orynqia-tour-card .track{height:5px;background:#1b2b47;border-radius:9px;overflow:hidden;margin:14px 0 18px}
#orynqia-tour-card .track span{height:100%;display:block;background:linear-gradient(90deg,#087bff,#26d7d0);transition:width .25s}
#orynqia-tour-card .actions{display:flex;gap:9px;align-items:center;justify-content:space-between;flex-wrap:wrap}
#orynqia-tour-card button{border:1px solid #34517a;border-radius:10px;padding:10px 14px;background:#122342;color:#eaf3ff;font-weight:800;cursor:pointer}
#orynqia-tour-card button.primary{background:#087bff;border-color:#087bff;color:white}
#orynqia-tour-card button:focus-visible,#orynqia-help-launch:focus-visible{outline:3px solid #8ec5ff;outline-offset:3px}
#orynqia-tour-card .close{position:absolute;right:14px;top:12px;border:0;background:transparent;font-size:22px;padding:2px 8px}
@media(max-width:600px){#orynqia-help-launch{right:12px;bottom:12px;padding:10px 12px}#orynqia-tour-card{padding:20px}}
@media(prefers-reduced-motion:reduce){.orynqia-reveal{opacity:1;transform:none;transition:none}html{scroll-behavior:auto}#orynqia-help-launch:hover{transform:none}}
`;

function initDashboardTheme(){
 // This is a dashboard-only preference. Never let it recolour public directories,
 // marketing pages, help articles, or standalone product landing pages.
 const dashboardFile=location.pathname.split('/').pop().toLowerCase();
 const dashboardPath=/^(admin|dashboard|student-dashboard|tutor-dashboard|vendor-dashboard|courier-dashboard|moderation|workspace)(\.html)?$/.test(dashboardFile);
 if(!dashboardPath)return;
 // Pricing and public pages retain their own deliberately designed palettes.
 const themes=[
  {name:'Anime Dream',bg:'#090b1e',primary:'#9b5cff',secondary:'#ff65b8',accent:'#35d6e8'},
  {name:'Ocean Glow',bg:'#071b2a',primary:'#087eae',secondary:'#21c7b7',accent:'#a5f3fc'},
  {name:'Sunset Pop',bg:'#24101f',primary:'#e34f85',secondary:'#ff9b54',accent:'#ffd166'},
  {name:'Light Candy',bg:'#f4f0ff',primary:'#7047d8',secondary:'#e34e9b',accent:'#168da5'}
 ];
 const key='orynqia-dashboard-theme';
 if(!document.getElementById('orynqia-shared-theme-css')){
  const style=document.createElement('style');style.id='orynqia-shared-theme-css';
  style.textContent=`
  :root{--oq-bg:#090b1e;--oq-primary:#9b5cff;--oq-secondary:#ff65b8;--oq-accent:#35d6e8}
  body:not(.oq-light-theme){background-color:var(--oq-bg)!important;background-image:radial-gradient(ellipse at 8% 0%,color-mix(in srgb,var(--oq-primary) 19%,transparent),transparent 38%),radial-gradient(ellipse at 95% 12%,color-mix(in srgb,var(--oq-accent) 14%,transparent),transparent 34%),linear-gradient(145deg,color-mix(in srgb,var(--oq-bg) 92%,#000),var(--oq-bg))!important;color:#f1f5ff}
  body:not(.oq-light-theme) header,body:not(.oq-light-theme) .top,body:not(.oq-light-theme) .topbar,body:not(.oq-light-theme) .student-topbar,body:not(.oq-light-theme) .admin-sidebar,body:not(.oq-light-theme) .sidebar{background:color-mix(in srgb,var(--oq-bg) 90%,#000)!important;border-color:color-mix(in srgb,var(--oq-primary) 24%,#1b2945)!important}
  body:not(.oq-light-theme) .panel,body:not(.oq-light-theme) .card,body:not(.oq-light-theme) .book,body:not(.oq-light-theme) .tile,body:not(.oq-light-theme) .account-card,body:not(.oq-light-theme) .stat,body:not(.oq-light-theme) .body,body:not(.oq-light-theme) .feed{background:color-mix(in srgb,var(--oq-bg) 82%,#14264a)!important;border-color:color-mix(in srgb,var(--oq-primary) 28%,#243452)!important;color:#edf3ff}
  body:not(.oq-light-theme) .hero{background:linear-gradient(120deg,color-mix(in srgb,var(--oq-bg) 75%,var(--oq-primary)),color-mix(in srgb,var(--oq-bg) 78%,var(--oq-accent)))!important;border-color:color-mix(in srgb,var(--oq-primary) 45%,#253452)!important}
  body:not(.oq-light-theme) .admin-nav a.active,body:not(.oq-light-theme) .admin-nav a:hover,body:not(.oq-light-theme) .side-link.active,body:not(.oq-light-theme) .student-sidebar a.active{background:color-mix(in srgb,var(--oq-primary) 25%,#101b35)!important;border-color:color-mix(in srgb,var(--oq-primary) 45%,transparent)!important;color:#fff!important}
  body:not(.oq-light-theme) button:not(.logout),body:not(.oq-light-theme) .btn{border-color:color-mix(in srgb,var(--oq-primary) 42%,transparent)}
  body:not(.oq-light-theme) .btn:not(.secondary),body:not(.oq-light-theme) button.primary{background:linear-gradient(110deg,var(--oq-primary),var(--oq-secondary))!important;color:#fff!important}
  body:not(.oq-light-theme) .eyebrow,body:not(.oq-light-theme) .tag,body:not(.oq-light-theme) .panel-head a{color:var(--oq-accent)}
  /* Keep ORYNQIA identity marks consistently white across dashboard headers and sidebars. */
  body .top .brand,body .topbar .brand,body header .brand,body .admin-logo,body .admin-logo-text,body .admin-sidebar .brand,body .student-topbar .brand{color:#fff!important}
  body .top,body .topbar,body header:has(.brand),body .student-topbar{background:#080f25!important}
  body .top .brand a,body .topbar .brand a,body header .brand a{color:#fff!important}
  body.oq-light-theme{background:#f4f0ff!important;color:#241d3a!important}
  body.oq-light-theme main{background:transparent!important}
  body.oq-light-theme header,body.oq-light-theme .top,body.oq-light-theme .topbar,body.oq-light-theme .student-topbar,body.oq-light-theme .admin-sidebar,body.oq-light-theme .sidebar{background:#fff!important;color:#241d3a!important;border-color:#ded3fa!important}
  body.oq-light-theme .panel,body.oq-light-theme .card,body.oq-light-theme .book,body.oq-light-theme .tile,body.oq-light-theme .account-card,body.oq-light-theme .stat,body.oq-light-theme .body,body.oq-light-theme .feed{background:linear-gradient(145deg,#fff,#f1eaff)!important;color:#241d3a!important;border-color:#ded3fa!important}
  body.oq-light-theme .hero{background:linear-gradient(120deg,#e9ddff,#fce8f3)!important;border-color:#d9c9fa!important}
  body.oq-light-theme h1,body.oq-light-theme h2,body.oq-light-theme h3,body.oq-light-theme .brand,body.oq-light-theme .admin-nav a,body.oq-light-theme .admin-profile-copy b{color:#33245b!important}
  body.oq-light-theme p,body.oq-light-theme .muted,body.oq-light-theme .empty,body.oq-light-theme small{color:#655b7d}
  body.oq-light-theme input,body.oq-light-theme select,body.oq-light-theme textarea{background:#fff!important;color:#241d3a!important;border-color:#d3c6ee!important}
  body.oq-light-theme .admin-nav a.active,body.oq-light-theme .admin-nav a:hover{background:#eee5ff!important;color:#482c9a!important}
  body.oq-light-theme .btn:not(.secondary),body.oq-light-theme button.primary{background:linear-gradient(110deg,#7047d8,#e34e9b)!important;color:#fff!important}
  `;
  document.head.appendChild(style);
 }
 function apply(name,save=true){
  const t=themes.find(x=>x.name===name)||themes[0],root=document.documentElement;
  root.dataset.oqTheme=t.name;
  root.style.setProperty('--oq-bg',t.bg);root.style.setProperty('--oq-primary',t.primary);root.style.setProperty('--oq-secondary',t.secondary);root.style.setProperty('--oq-accent',t.accent);
  document.body.classList.toggle('oq-light-theme',t.name==='Light Candy');
  document.querySelectorAll('[data-oq-theme-select]').forEach(s=>{if(s.value!==t.name)s.value=t.name});
  if(save){try{localStorage.setItem(key,t.name)}catch(_){}}
 }
 let saved='Ocean Glow';try{saved=localStorage.getItem(key)||saved}catch(_){}if(saved==='Anime Dream'||saved==='Light Candy')saved='Ocean Glow';
 apply(saved,false);
 document.addEventListener('change',e=>{if(e.target&&e.target.matches('[data-oq-theme-select]'))apply(e.target.value,true)});
 addEventListener('storage',e=>{if(e.key===key&&e.newValue)apply(e.newValue,false)});
}


function initOrynqiaBrandSystem(){
 // Keep existing page content and branding intact. Do not inject a global connected-services/security banner.
 const injected=document.getElementById('oq-global-trust');
 if(injected)injected.remove();
 const style=document.getElementById('oq-brand-system-style');
 if(style)style.remove();
 const footer=document.querySelector('body>footer');
 if(footer)footer.classList.add('oq-polished-footer');
 // Preserve existing brand artwork. Only add the official mark when a header brand has no logo artwork at all.
 document.querySelectorAll('header .brand,header a.brand,.topbar .brand').forEach(brand=>{
  if(brand.querySelector('img,svg,.logo,.brand-mark,.brandmark,.brand-icon'))return;
  const mark=document.createElement('img');mark.src='/favicon.svg';mark.alt='';mark.width=28;mark.height=28;mark.setAttribute('aria-hidden','true');mark.style.cssText='width:28px;height:28px;object-fit:contain;flex:none;margin-right:8px';brand.prepend(mark);
 });
}


function initAccountNavigation(){
 const projectUrl='https://mekiuquhbnorwigijsqa.supabase.co';
 const anonKey='sb_publishable_9hi8b3lyf-V3XGnJRa0u2g_UWiLNOsF';
 const logoutUrl='https://one.orynqia.name.ng/auth.html?mode=logout';
 const style=document.createElement('style');style.textContent='.oq-account-actions{display:grid;gap:5px;margin:12px 8px 8px;padding-top:10px;border-top:1px solid #8b9bb522}.oq-account-actions a,.oq-account-actions button{display:flex;align-items:center;gap:10px;width:100%;min-height:40px;padding:9px 12px;border:0;border-radius:9px;background:transparent;color:inherit;font:inherit;font-size:12px;line-height:1.3;font-weight:750;text-align:left;text-decoration:none;cursor:pointer}.oq-account-actions.oq-account-actions-inline{display:flex;align-items:center;gap:6px;margin:0;padding:0;border:0;flex-wrap:wrap}.oq-account-actions.oq-account-actions-inline a,.oq-account-actions.oq-account-actions-inline button{width:auto;min-height:34px;padding:7px 10px}.oq-account-actions.oq-account-actions-floating{position:fixed;z-index:100000;right:14px;bottom:14px;background:#fff;color:#18334b;border:1px solid #dce5ed;border-radius:12px;padding:5px;box-shadow:0 8px 30px #102a4326}.oq-account-actions a:hover,.oq-account-actions button:hover{background:#8b9bb522}.oq-account-actions .oq-signout{color:#c45a63}.oq-account-actions .oq-account-icon{width:20px;text-align:center;flex:none}';document.head.appendChild(style);
 const cookieValue=(name)=>{const m=document.cookie.match(new RegExp('(?:^|; )'+name+'=([^;]*)'));return m?Number(decodeURIComponent(m[1])):0};
 const decodeIat=(token)=>{try{const part=token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return Number(JSON.parse(atob(part)).iat||0)*1000}catch{return 0}};
 const nav=()=>document.querySelector('.admin-nav,.student-sidebar nav,aside.side,aside.sidebar,nav.side-nav,.sidebar nav,nav[aria-label*="navigation" i]');
 const isLogoutControl=(el)=>{const label=((el.id||'')+' '+(el.textContent||'')).toLowerCase();if(/sign.?out\s*(other|all other)|signoutothers|other sessions|other devices/.test(label))return false;return /logout|signout|sign-out/i.test(label)};
 document.addEventListener('click',e=>{
  const control=e.target?.closest?.('button,a');
  if(!control||!isLogoutControl(control))return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  location.assign(logoutUrl);
 },true);
 import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(async({createClient})=>{
  const sb=createClient(projectUrl,anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  const {data,error}=await sb.auth.getSession();if(error||!data?.session)return;
  const session=data.session,marker=cookieValue('orynqia_logout_at'),iat=Math.floor(decodeIat(session.access_token)/1000);
  if(marker&&iat&&iat<marker){
   await sb.auth.signOut({scope:'local'}).catch(()=>{});
   return;
  }
  document.querySelectorAll('header a[href*="one.orynqia.name.ng/auth"]').forEach(link=>{link.hidden=true;});
  const side=nav();
  const container=side||document.querySelector('header .top-actions,header .shell-actions,header .navlinks,header .links,header nav,header')||document.body;
  if(container&&!container.querySelector('.oq-account-actions')){
   const hasLogout=[...container.querySelectorAll('a,button')].some(isLogoutControl);
   const hasAccount=[...container.querySelectorAll('a')].some(link=>/account|profile/i.test(link.textContent||'')||/account\.html/i.test(link.getAttribute('href')||''));
   if(!hasLogout||!hasAccount){
    const floating=container===document.body;const actions=document.createElement('div');actions.className='oq-account-actions'+(side?'':' oq-account-actions-inline')+(floating?' oq-account-actions-floating':'');
    actions.innerHTML=(hasAccount?'':'<a href="https://orynqia.name.ng/account.html"><span class="oq-account-icon" aria-hidden="true">♙</span><span>My account</span></a>')+(hasLogout?'':'<button type="button" class="oq-signout" data-oq-signout><span class="oq-account-icon" aria-hidden="true">↪</span><span>Log out</span></button>');
    container.appendChild(actions);
    actions.querySelector('[data-oq-signout]')?.addEventListener('click',()=>location.assign(logoutUrl));
   }
  }
 }).catch(e=>console.warn('ORYNQIA account navigation unavailable:',e?.message||e));
}

function init(){
 initAccountNavigation();
 initOrynqiaBrandSystem();
 initDashboardTheme();
 if(document.getElementById('orynqia-help-launch'))return;
 const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
 const progress=document.createElement('div');progress.id='orynqia-reading-progress';progress.setAttribute('aria-hidden','true');document.body.appendChild(progress);
 const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?Math.min(100,scrollY/max*100):0)+'%'};
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver'in window){
  const targets=[...document.querySelectorAll('main section, main article, .hero, .book, .card, .feature-card, .module-card, .service-card, .ecosystem-card')].filter(el=>!el.closest('#orynqia-tour-backdrop'));
  targets.forEach((el,i)=>{if(el.classList.contains('orynqia-reveal'))return;el.classList.add('orynqia-reveal');el.style.transitionDelay=(Math.min(i%4,3)*65)+'ms'});
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('orynqia-visible');io.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -35px 0px'});
  targets.forEach(el=>io.observe(el));
 }else document.querySelectorAll('main section, main article, .hero, .book, .card, .feature-card, .module-card, .service-card, .ecosystem-card').forEach(el=>el.classList.add('orynqia-visible'));
 const backdrop=document.createElement('div');backdrop.id='orynqia-tour-backdrop';backdrop.setAttribute('role','dialog');backdrop.setAttribute('aria-modal','true');backdrop.setAttribute('aria-labelledby','orynqia-tour-title');
 backdrop.innerHTML='<div id="orynqia-tour-card"><button class="close" type="button" aria-label="Close guide">×</button><div class="eyebrow">ORYNQIA · QUICK GUIDE</div><div class="track"><span></span></div><div class="eyebrow" id="orynqia-tour-count"></div><h2 id="orynqia-tour-title"></h2><p id="orynqia-tour-copy"></p><div class="actions"><button type="button" data-act="skip">Skip tour</button><div style="display:flex;gap:8px"><button type="button" data-act="back">Back</button><button class="primary" type="button" data-act="next">Next</button></div></div></div>';
 document.body.appendChild(backdrop);
 const launch=document.createElement('button');launch.id='orynqia-help-launch';launch.type='button';launch.innerHTML='<span aria-hidden="true">ⓘ</span> Help · Take a tour';launch.setAttribute('aria-label','Open ORYNQIA help and take a tour');document.body.appendChild(launch);
 const help=document.querySelector('.home-help-float, #orynqia-need-help-launch')||document.createElement('a');help.id='orynqia-need-help-launch';help.href='https://orynqia.name.ng/support';help.setAttribute('aria-label','Need help? Open ORYNQIA Support');if(!help.isConnected){help.innerHTML='? <span>Need help?</span>';document.body.appendChild(help);}
 let index=0,previousFocus=null;
 const card=backdrop.querySelector('#orynqia-tour-card'),title=backdrop.querySelector('#orynqia-tour-title'),copy=backdrop.querySelector('#orynqia-tour-copy'),count=backdrop.querySelector('#orynqia-tour-count'),bar=backdrop.querySelector('.track span'),back=backdrop.querySelector('[data-act="back"]'),next=backdrop.querySelector('[data-act="next"]');
 function render(){const s=steps[index];count.textContent='STEP '+(index+1)+' OF '+steps.length;title.textContent=s[0];copy.textContent=s[1];bar.style.width=((index+1)/steps.length*100)+'%';back.disabled=index===0;back.style.opacity=index===0?'.45':'1';next.textContent=index===steps.length-1?'Finish':'Next'}
 function close(){backdrop.classList.remove('orynqia-open');try{localStorage.setItem(KEY,'1')}catch(_){}if(previousFocus)previousFocus.focus()}
 function open(){previousFocus=document.activeElement;index=0;render();backdrop.classList.add('orynqia-open');card.querySelector('.close').focus()}
 launch.addEventListener('click',open);
 backdrop.addEventListener('click',e=>{if(e.target===backdrop)close()});
 card.querySelector('.close').addEventListener('click',close);
 card.querySelector('[data-act="skip"]').addEventListener('click',close);
 back.addEventListener('click',()=>{if(index>0){index--;render()}});
 next.addEventListener('click',()=>{if(index<steps.length-1){index++;render()}else close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&backdrop.classList.contains('orynqia-open'))close()});
 const schedule=()=>{if(isHome){try{if(!localStorage.getItem(KEY))setTimeout(open,250)}catch(_){setTimeout(open,250)}}};
 const promo=document.getElementById('campaignOverlay');
 if(promo){
  setTimeout(()=>{if(promo.classList.contains('open'))promo.addEventListener('orynqia:promo-closed',schedule,{once:true});else schedule();},900);
 }else if(isHome){try{if(!localStorage.getItem(KEY))setTimeout(open,900)}catch(_){setTimeout(open,900)}}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();