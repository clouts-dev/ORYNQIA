import {createClient} from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const membershipOnlyHosts=new Set(["ajoora.orynqia.name.ng","business.orynqia.name.ng","business-centre.orynqia.name.ng","host.orynqia.name.ng"]);\nconst isRootServiceHub=location.hostname==="orynqia.name.ng"&&/^(\\/business-centre(?:\\.html)?|\\/service-hub(?:\\.html)?)$/i.test(location.pathname);\nif((membershipOnlyHosts.has(location.hostname)||isRootServiceHub)&&!location.pathname.includes("wallet")){
 const db=createClient("https://mekiuquhbnorwigijsqa.supabase.co","sb_publishable_9hi8b3lyf-V3XGnJRa0u2g_UWiLNOsF",{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
 let banner=null;
 function removeBanner(){banner?.remove();banner=null;}
 async function checkActivation(){
  try{
   const {data:{session}}=await db.auth.getSession();if(!session){removeBanner();return;}
   const {data,error}=await db.from("wallet_accounts").select("activation_status").eq("user_id",session.user.id).maybeSingle();
   if(error){console.warn("ORYNQIA wallet status unavailable:",error.message);return;}
   if(data?.activation_status==="active"){removeBanner();return;}
   if(banner)return;
   banner=document.createElement("aside");banner.setAttribute("role","status");banner.style.cssText="position:fixed;z-index:2147483000;left:50%;bottom:14px;transform:translateX(-50%);width:min(680px,calc(100% - 24px));display:flex;align-items:center;justify-content:space-between;gap:14px;padding:13px 15px;border:1px solid #3b3b3b;border-radius:13px;background:#111;color:#fff;box-shadow:0 12px 40px #0005;font:13px/1.4 Inter,system-ui,sans-serif";
   const copy=document.createElement("div");copy.innerHTML='<strong style="display:block;font-size:13px">₦1,000 membership activation pending</strong><span style="color:#d0d0d0;font-size:11px">Fund your shared wallet to join AJOORA referral rewards or activate eligible service-hub membership.</span>';
   const link=document.createElement("a");const walletUrl=new URL("https://one.orynqia.name.ng/wallet.html");walletUrl.hash=new URLSearchParams({access_token:session.access_token,refresh_token:session.refresh_token,token_type:"bearer"}).toString();link.href=walletUrl.toString();link.textContent="Activate wallet";link.style.cssText="flex:none;background:#fff;color:#111;text-decoration:none;font-weight:900;border-radius:8px;padding:10px 12px;font-size:11px";
   banner.append(copy,link);document.body.appendChild(banner);
  }catch(e){console.warn("ORYNQIA activation check failed:",e);}
 }
 db.auth.onAuthStateChange(()=>setTimeout(checkActivation,200));
 checkActivation();
}