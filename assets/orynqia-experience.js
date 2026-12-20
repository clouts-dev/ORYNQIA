(()=>{'use strict';
const KEY='orynqia_tour_v1_done:'+location.pathname.toLowerCase();
const path=location.pathname.toLowerCase();
const isAI=/clovenai/.test(path);
const pageName=path.includes('textbooks')?'Textbook Library':path.includes('community')?'Student Community':path.includes('cbt')?'CBT Practice':path.includes('question-bank')?'Question Bank':path.includes('learn')?'Virtual Classroom':path.includes('admin')?'Admin Workspace':path.includes('pricing')?'Premium & Payments':path.includes('ecosystem')?'Ecosystem Directory':path.includes('dashboard')?'Student Dashboard':isAI?'CLOVEN AI':'ORYNQIA';
const steps=isAI?[
 ['Welcome to CLOVEN AI','Your academic assistant is designed to help you understand topics, practise and study more confidently.'],
 ['Choose your learning focus','Start with a subject or ask a clear question. Include your exam, topic and level for more relevant explanations.'],
 ['Learn step by step','Ask follow-up questions, request examples and tell CLOVEN AI when you need a simpler explanation.'],
 ['Keep your study organised','Use your dashboard and study tools to return to your learning activity. Always review important answers against trusted learning materials.']
]:[
 ['Welcome to '+pageName,'This quick tour shows you the main areas and how to get help. You can replay it any time from the Help button.'],
 ['Find your next action','Use the page navigation and main action buttons to open the feature you need. On the dashboard, your learning tools and ecosystem services are grouped together.'],
 ['Scroll through the sections','ORYNQIA reveals key content as you move down the page. Use the progress line at the top to see how far you have explored.'],
 ['Save your progress','Sign in before saving practice attempts, joining groups, enrolling in classes or managing your account.'],
 ['Need help later?','Select Help → Take a tour whenever you want to see these instructions again. You can close this guide at any time.']
];
const css=`
#orynqia-reading-progress{position:fixed;z-index:99990;left:0;top:0;height:3px;width:0;background:linear-gradient(90deg,#087bff,#26d7d0);box-shadow:0 0 12px #087bff66;pointer-events:none}
.orynqia-reveal{opacity:0;transform:translateY(18px);transition:opacity .65s ease,transform .65s cubic-bezier(.2,.7,.2,1)}
.orynqia-reveal.orynqia-visible{opacity:1;transform:none}
#orynqia-help-launch{position:fixed;right:20px;bottom:20px;z-index:99991;border:1px solid #5a9cff;background:linear-gradient(135deg,#0757d9,#123b70);color:#fff;border-radius:999px;padding:12px 17px;font:800 14px system-ui;box-shadow:0 10px 30px #00102c55;cursor:pointer;display:flex;align-items:center;gap:8px}
#orynqia-help-launch:hover{filter:brightness(1.12);transform:translateY(-2px)}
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
@media(max-width:600px){#orynqia-help-launch{right:12px;bottom:12px;padding:11px 14px}#orynqia-tour-card{padding:20px}}
@media(prefers-reduced-motion:reduce){.orynqia-reveal{opacity:1;transform:none;transition:none}html{scroll-behavior:auto}#orynqia-help-launch:hover{transform:none}}
`;
function init(){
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
 let index=0,previousFocus=null;
 const card=backdrop.querySelector('#orynqia-tour-card'),title=backdrop.querySelector('#orynqia-tour-title'),copy=backdrop.querySelector('#orynqia-tour-copy'),count=backdrop.querySelector('#orynqia-tour-count'),bar=backdrop.querySelector('.track span'),back=backdrop.querySelector('[data-act="back"]'),next=backdrop.querySelector('[data-act="next"]');
 function render(){const s=steps[index];count.textContent='STEP '+(index+1)+' OF '+steps.length;title.textContent=s[0];copy.textContent=s[1];bar.style.width=((index+1)/steps.length*100)+'%';back.disabled=index===0;back.style.opacity=index===0?'.45':'1';next.textContent=index===steps.length-1?'Finish':'Next'}
 function close(){backdrop.classList.remove('orynqia-open');localStorage.setItem(KEY,'1');if(previousFocus)previousFocus.focus()}
 function open(){previousFocus=document.activeElement;index=0;render();backdrop.classList.add('orynqia-open');card.querySelector('.close').focus()}
 launch.addEventListener('click',open);
 backdrop.addEventListener('click',e=>{if(e.target===backdrop)close()});
 card.querySelector('.close').addEventListener('click',close);
 card.querySelector('[data-act="skip"]').addEventListener('click',()=>{localStorage.setItem(KEY,'1');close()});
 back.addEventListener('click',()=>{if(index>0){index--;render()}});
 next.addEventListener('click',()=>{if(index<steps.length-1){index++;render()}else{localStorage.setItem(KEY,'1');close()}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&backdrop.classList.contains('orynqia-open'))close()});
 if(!localStorage.getItem(KEY))setTimeout(open,1400);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();