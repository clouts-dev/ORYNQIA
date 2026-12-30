import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const admin = createClient(SUPABASE_URL, SERVICE_ROLE, { auth: { persistSession: false } });
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-orynqia-key, x-request-id",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
};
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: cors });
const hash = async (s: string) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2,"0")).join("");
};
const randomHex = (bytes: number) => {
  const a = crypto.getRandomValues(new Uint8Array(bytes));
  return Array.from(a).map(b => b.toString(16).padStart(2,"0")).join("");
};

async function userFromRequest(req: Request) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return null;
  const client = createClient(SUPABASE_URL, ANON_KEY, { auth: { persistSession: false } });
  const { data, error } = await client.auth.getUser(token);
  return error ? null : data.user;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const url = new URL(req.url);
  const path = url.pathname.replace(/^.*\/functions\/v1\/orynqia-api/, "") || "/";
  const requestId = (req.headers.get("x-request-id") || crypto.randomUUID()).slice(0,100);

  try {
    if (req.method === "POST" && path === "/keys/issue") {
      const user = await userFromRequest(req);
      if (!user) return reply({ error: "AUTH_REQUIRED" }, 401);
      const body = await req.json();
      const projectId = String(body.project_id || "");
      const label = String(body.label || "Default key").trim().slice(0,60);
      const environment = body.environment === "live" ? "live" : "test";
      const scopes = Array.isArray(body.scopes) ? body.scopes.filter((s: unknown) => ["platform:ping","games:read","payments:write"].includes(String(s))) : ["platform:ping","games:read"];
      if (!projectId || !scopes.length) return reply({ error: "INVALID_PROJECT_OR_SCOPES" }, 400);
      const { data: project } = await admin.from("orynqia_developer_projects").select("id,owner_id,status,environment").eq("id", projectId).eq("owner_id", user.id).maybeSingle();
      if (!project || project.status !== "active") return reply({ error: "PROJECT_NOT_FOUND" }, 404);
      if (environment === "live") return reply({ error: "LIVE_KEYS_NOT_ENABLED", message: "Live keys will be enabled after billing and production API verification. Use a test key for now." }, 409);
      const rawKey = "ory_test_" + randomHex(32);
      const keyHash = await hash(rawKey);
      const { data: row, error } = await admin.from("orynqia_developer_api_keys").insert({
        project_id: project.id, owner_id: user.id, label, key_prefix: rawKey.slice(0,18),
        key_hash: keyHash, environment, scopes, status: "active"
      }).select("id,label,key_prefix,environment,scopes,created_at").single();
      if (error) return reply({ error: "KEY_CREATE_FAILED", detail: error.message }, 500);
      return reply({ key: rawKey, key_metadata: row, warning: "This secret is shown once. Copy it now; it cannot be retrieved later." }, 201);
    }

    if (req.method === "POST" && path === "/keys/list") {
      const user = await userFromRequest(req);
      if (!user) return reply({ error: "AUTH_REQUIRED" }, 401);
      const body = await req.json();
      const projectId = String(body.project_id || "");
      const { data: project } = await admin.from("orynqia_developer_projects").select("id").eq("id",projectId).eq("owner_id",user.id).maybeSingle();
      if (!project) return reply({ error: "PROJECT_NOT_FOUND" },404);
      const { data, error } = await admin.from("orynqia_developer_api_keys").select("id,label,key_prefix,environment,scopes,status,last_used_at,expires_at,created_at,revoked_at").eq("project_id",projectId).eq("owner_id",user.id).order("created_at",{ascending:false});
      if (error) return reply({error:"KEY_LIST_FAILED"},500);
      return reply({keys:data || []});
    }

    if (req.method === "POST" && path === "/keys/revoke") {
      const user = await userFromRequest(req);
      if (!user) return reply({ error: "AUTH_REQUIRED" }, 401);
      const body = await req.json();
      const keyId = String(body.key_id || "");
      const { data, error } = await admin.from("orynqia_developer_api_keys").update({status:"revoked",revoked_at:new Date().toISOString()}).eq("id",keyId).eq("owner_id",user.id).select("id").maybeSingle();
      if (error || !data) return reply({error:"KEY_NOT_FOUND_OR_ALREADY_REVOKED"},404);
      return reply({revoked:true,key_id:keyId});
    }


    if (req.method === "POST" && path === "/merchant/config") {
      const user = await userFromRequest(req);
      if (!user) return reply({error:"AUTH_REQUIRED"},401);
      const body = await req.json();
      const projectId = String(body.project_id || "");
      const merchantName = String(body.merchant_name || "").trim().slice(0,100);
      const subaccount = String(body.paystack_subaccount_code || "").trim();
      const webhookUrl = String(body.webhook_url || "").trim();
      if (!projectId || merchantName.length < 2) return reply({error:"INVALID_MERCHANT_PROFILE"},400);
      if (subaccount && !/^ACCT_[A-Za-z0-9]+$/.test(subaccount)) return reply({error:"INVALID_PAYSTACK_SUBACCOUNT"},400);
      if (webhookUrl) {
        let parsed: URL;
        try { parsed = new URL(webhookUrl); } catch { return reply({error:"INVALID_WEBHOOK_URL"},400); }
        if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.hostname === "localhost" ||
            parsed.hostname.endsWith(".local") || parsed.hostname === "127.0.0.1" || parsed.hostname === "::1") {
          return reply({error:"WEBHOOK_URL_MUST_BE_PUBLIC_HTTPS"},400);
        }
      }
      const {data:project} = await admin.from("orynqia_developer_projects").select("id,owner_id,status").eq("id",projectId).eq("owner_id",user.id).maybeSingle();
      if (!project || project.status !== "active") return reply({error:"PROJECT_NOT_FOUND"},404);
      const {data:existing} = await admin.from("orynqia_developer_commerce_profiles").select("webhook_secret").eq("project_id",projectId).maybeSingle();
      const webhookSecret = existing?.webhook_secret || ("ory_whsec_" + randomHex(32));
      const {error} = await admin.from("orynqia_developer_commerce_profiles").upsert({
        project_id:projectId,owner_id:user.id,merchant_name:merchantName,
        paystack_subaccount_code:subaccount || null,webhook_url:webhookUrl || null,
        webhook_secret:webhookSecret,updated_at:new Date().toISOString()
      },{onConflict:"project_id"});
      if(error) return reply({error:"MERCHANT_PROFILE_SAVE_FAILED"},500);
      return reply({saved:true,webhook_secret:existing?.webhook_secret ? undefined : webhookSecret,
        message:existing?.webhook_secret ? "Profile updated. Existing webhook signing secret was retained." : "Copy the webhook signing secret now. It will not be shown again."},200);
    }

    if (req.method === "POST" && path === "/merchant/profile") {
      const user = await userFromRequest(req);
      if (!user) return reply({error:"AUTH_REQUIRED"},401);
      const body = await req.json();
      const projectId = String(body.project_id || "");
      const {data:project} = await admin.from("orynqia_developer_projects").select("id").eq("id",projectId).eq("owner_id",user.id).maybeSingle();
      if (!project) return reply({error:"PROJECT_NOT_FOUND"},404);
      const {data,error} = await admin.from("orynqia_developer_commerce_profiles")
        .select("project_id,merchant_name,paystack_subaccount_code,webhook_url,currency,live_enabled,platform_fee_minor,created_at,updated_at")
        .eq("project_id",projectId).maybeSingle();
      if(error) return reply({error:"MERCHANT_PROFILE_READ_FAILED"},500);
      return reply({profile:data || null});
    }

    if (req.method === "POST" && path === "/v1/payments/initialize") {
      const supplied = req.headers.get("x-orynqia-key") || "";
      if (!supplied.startsWith("ory_test_") && !supplied.startsWith("ory_live_")) return reply({error:"API_KEY_REQUIRED"},401);
      const keyHash = await hash(supplied);
      const {data:key} = await admin.from("orynqia_developer_api_keys")
        .select("id,project_id,owner_id,scopes,status,expires_at,environment,orynqia_developer_projects!inner(status)")
        .eq("key_hash",keyHash).maybeSingle();
      if(!key || key.status!=="active" || (key.expires_at && new Date(key.expires_at)<=new Date())) return reply({error:"INVALID_OR_EXPIRED_API_KEY"},401);
      const project = (key as any).orynqia_developer_projects;
      if(!project || project.status!=="active") return reply({error:"PROJECT_SUSPENDED"},403);
      if(!key.scopes.includes("payments:write")) return reply({error:"INSUFFICIENT_SCOPE",required_scope:"payments:write"},403);
      const body = await req.json();
      const amount = Number(body.amount_minor);
      const email = String(body.email || "").trim().toLowerCase();
      const callbackUrl = body.callback_url ? String(body.callback_url) : undefined;
      if(!Number.isSafeInteger(amount) || amount < 100 || amount > 100000000 || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
        return reply({error:"INVALID_PAYMENT_DETAILS"},400);
      }
      if(callbackUrl) {
        let callback: URL;
        try { callback = new URL(callbackUrl); } catch { return reply({error:"INVALID_CALLBACK_URL"},400); }
        if(callback.protocol!=="https:" || callback.username || callback.password) return reply({error:"CALLBACK_MUST_USE_HTTPS"},400);
      }
      const {data:profile} = await admin.from("orynqia_developer_commerce_profiles")
        .select("merchant_name,paystack_subaccount_code,platform_fee_minor,currency,live_enabled")
        .eq("project_id",key.project_id).maybeSingle();
      if(!profile) return reply({error:"MERCHANT_ONBOARDING_REQUIRED",message:"Configure your merchant profile before initializing payments."},409);
      const isLive = key.environment === "live";
      if(isLive && (!profile.live_enabled || !profile.paystack_subaccount_code)) return reply({error:"LIVE_PAYMENTS_NOT_ENABLED"},403);
      const paystackSecret = isLive ? Deno.env.get("PAYSTACK_SECRET_KEY") : Deno.env.get("PAYSTACK_TEST_SECRET_KEY");
      if(!paystackSecret) return reply({error:"PAYMENT_PROVIDER_NOT_CONFIGURED",message:"The matching Paystack test/live secret is not configured on ORYNQIA yet."},503);
      const reference = "orydev_" + crypto.randomUUID().replaceAll("-","");
      const payload:any = {email,amount,currency:profile.currency || "NGN",reference,metadata:{orynqia_project_id:key.project_id,orynqia_reference:reference,merchant_name:profile.merchant_name}};
      if(callbackUrl) payload.callback_url=callbackUrl;
      if(isLive) {
        payload.subaccount=profile.paystack_subaccount_code;
        if(Number(profile.platform_fee_minor)>0) payload.transaction_charge=Number(profile.platform_fee_minor);
      }
      const response = await fetch("https://api.paystack.co/transaction/initialize",{
        method:"POST",headers:{"Authorization":"Bearer "+paystackSecret,"Content-Type":"application/json"},body:JSON.stringify(payload)
      });
      const result = await response.json();
      if(!response.ok || !result.status || !result.data?.authorization_url) return reply({error:"PAYSTACK_INITIALIZATION_FAILED",message:result.message || "Payment initialization failed."},502);
      const {error:saveError}=await admin.from("orynqia_developer_payment_sessions").insert({
        project_id:key.project_id,owner_id:key.owner_id,reference,amount_minor:amount,currency:profile.currency || "NGN",
        customer_email:email,checkout_url:result.data.authorization_url,status:"pending",provider_payload:{access_code:result.data.access_code,environment:key.environment}
      });
      if(saveError) return reply({error:"PAYMENT_SESSION_SAVE_FAILED"},500);
      return reply({authorization_url:result.data.authorization_url,reference,access_code:result.data.access_code,status:"pending"},201);
    }

    if (req.method === "POST" && path === "/webhooks/paystack") {
      const raw = await req.text();
      const signature = req.headers.get("x-paystack-signature") || "";
      const secrets = [Deno.env.get("PAYSTACK_TEST_SECRET_KEY"),Deno.env.get("PAYSTACK_SECRET_KEY")].filter(Boolean) as string[];
      let verifiedSecret:string | null = null;
      for(const secret of secrets) {
        const cryptoKey=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-512"},false,["sign"]);
        const digest=await crypto.subtle.sign("HMAC",cryptoKey,new TextEncoder().encode(raw));
        const expected=Array.from(new Uint8Array(digest)).map(b=>b.toString(16).padStart(2,"0")).join("");
        if(signature.length===expected.length && expected===signature) { verifiedSecret=secret; break; }
      }
      if(!verifiedSecret) return reply({error:"INVALID_PAYSTACK_SIGNATURE"},401);
      const event=JSON.parse(raw);
      if(event.event!=="charge.success") return reply({received:true,ignored:true});
      const reference=String(event.data?.reference || "");
      if(!reference) return reply({error:"MISSING_REFERENCE"},400);
      const verifyResponse=await fetch("https://api.paystack.co/transaction/verify/"+encodeURIComponent(reference),{headers:{Authorization:"Bearer "+verifiedSecret}});
      const verified=await verifyResponse.json();
      const tx=verified.data;
      if(!verifyResponse.ok || !verified.status || tx?.status!=="success" || tx?.reference!==reference || tx?.currency!=="NGN") return reply({error:"TRANSACTION_NOT_VERIFIED"},400);
      const {data:session}=await admin.from("orynqia_developer_payment_sessions").select("id,project_id,amount_minor,currency,status").eq("reference",reference).maybeSingle();
      if(!session) return reply({error:"PAYMENT_SESSION_NOT_FOUND"},404);
      if(Number(tx.requested_amount)!==Number(session.amount_minor) || Number(tx.amount)!==Number(tx.requested_amount)+Number(tx.fees||0) || tx.currency!==session.currency) return reply({error:"PAYMENT_AMOUNT_MISMATCH"},400);
      const {data:profile}=await admin.from("orynqia_developer_commerce_profiles").select("webhook_url,webhook_secret").eq("project_id",session.project_id).maybeSingle();
      const eventKey="paystack:charge.success:"+reference;
      const eventPayload={id:eventKey,type:"payment.succeeded",data:{reference,amount_minor:session.amount_minor,currency:session.currency,paid_at:tx.paid_at,provider:"paystack"}};
      let {data:eventRow,error:eventError}=await admin.from("orynqia_developer_payment_events").insert({
        provider_event_key:eventKey,project_id:session.project_id,reference,event_type:"payment.succeeded",payload:eventPayload,verified:true
      }).select("id").single();
      if(eventError && String(eventError.message).toLowerCase().includes("duplicate")) {
        const existingEvent=await admin.from("orynqia_developer_payment_events").select("id").eq("provider_event_key",eventKey).single();
        eventRow=existingEvent.data; eventError=existingEvent.error;
      }
      if(eventError || !eventRow?.id) return reply({error:"EVENT_RECORD_FAILED"},500);
      if(session.status!=="paid") {
        const {error:paidError}=await admin.from("orynqia_developer_payment_sessions").update({status:"paid",provider_transaction_id:Number(tx.id),paid_at:tx.paid_at || new Date().toISOString()}).eq("id",session.id).eq("status","pending");
        if(paidError) return reply({error:"PAYMENT_STATUS_UPDATE_FAILED"},500);
      }
      if(profile?.webhook_url && profile?.webhook_secret) {
        const body=JSON.stringify({id:eventKey,type:"payment.succeeded",created_at:new Date().toISOString(),data:{reference,amount_minor:session.amount_minor,currency:session.currency,paid_at:tx.paid_at,provider:"paystack"}});
        const hkey=await crypto.subtle.importKey("raw",new TextEncoder().encode(profile.webhook_secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
        const sig=await crypto.subtle.sign("HMAC",hkey,new TextEncoder().encode(body));
        const signatureHex=Array.from(new Uint8Array(sig)).map(b=>b.toString(16).padStart(2,"0")).join("");
        const {data:delivery,error:deliveryError}=await admin.from("orynqia_developer_webhook_deliveries").upsert(
          {event_id:eventRow.id,project_id:session.project_id,destination_url:profile.webhook_url},
          {onConflict:"event_id,project_id"}
        ).select("id,status,attempt_count").single();
        if(deliveryError || !delivery?.id) return reply({error:"WEBHOOK_DELIVERY_RECORD_FAILED"},500);
        if(delivery.status!=="delivered") {
          try {
            const controller=new AbortController(); const timer=setTimeout(()=>controller.abort(),5000);
            const deliveryResponse=await fetch(profile.webhook_url,{method:"POST",headers:{"Content-Type":"application/json","X-ORYNQIA-Event":eventKey,"X-ORYNQIA-Signature":"sha256="+signatureHex},body,signal:controller.signal,redirect:"error"});
            clearTimeout(timer);
            await admin.from("orynqia_developer_webhook_deliveries").update({attempt_count:Number(delivery.attempt_count||0)+1,response_status:deliveryResponse.status,response_excerpt:(await deliveryResponse.text()).slice(0,500),status:deliveryResponse.ok?"delivered":"retry",delivered_at:deliveryResponse.ok?new Date().toISOString():null,next_attempt_at:new Date(Date.now()+60000).toISOString()}).eq("id",delivery.id);
          } catch(e) {
            await admin.from("orynqia_developer_webhook_deliveries").update({attempt_count:Number(delivery.attempt_count||0)+1,status:"retry",response_excerpt:String(e).slice(0,500),next_attempt_at:new Date(Date.now()+60000).toISOString()}).eq("id",delivery.id);
          }
        }
      }
      return reply({received:true,processed:true,reference});
    }

    if (path.startsWith("/v1/") && req.method !== "GET") return reply({error:"METHOD_NOT_ALLOWED"},405);
    if (path === "/v1/health" || path === "/v1/games") {
      const supplied = req.headers.get("x-orynqia-key") || "";
      if (!supplied.startsWith("ory_test_") && !supplied.startsWith("ory_live_")) return reply({error:"API_KEY_REQUIRED"},401);
      const keyHash = await hash(supplied);
      const { data: key } = await admin.from("orynqia_developer_api_keys")
        .select("id,project_id,owner_id,scopes,status,expires_at,environment,orynqia_developer_projects!inner(status)")
        .eq("key_hash",keyHash).maybeSingle();
      if (!key || key.status !== "active" || (key.expires_at && new Date(key.expires_at) <= new Date())) return reply({error:"INVALID_OR_EXPIRED_API_KEY"},401);
      const project = (key as any).orynqia_developer_projects;
      if (!project || project.status !== "active") return reply({error:"PROJECT_SUSPENDED"},403);
      const requiredScope = path === "/v1/games" ? "games:read" : "platform:ping";
      if (!key.scopes.includes(requiredScope)) return reply({error:"INSUFFICIENT_SCOPE",required_scope:requiredScope},403);
      const { data: subscription } = await admin.from("orynqia_developer_subscriptions")
        .select("plan_code,monthly_request_limit,status,current_period_start,current_period_end")
        .eq("project_id",key.project_id).in("status",["trial","active"]).order("created_at",{ascending:false}).limit(1).maybeSingle();
      const limit = subscription?.monthly_request_limit ?? 1000;
      const periodStart = subscription?.current_period_start || new Date(new Date().getFullYear(),new Date().getMonth(),1).toISOString();
      const service = path === "/v1/games" ? "games" : "platform";
      const operation = path === "/v1/games" ? "list_games" : "ping";
      const { data: usageResult, error: usageError } = await admin.rpc("reserve_orynqia_developer_usage", {
        p_project_id:key.project_id,
        p_api_key_id:key.id,
        p_service:service,
        p_operation:operation,
        p_request_id:requestId,
        p_limit:limit,
        p_period_start:periodStart,
        p_billable:(subscription?.plan_code || "free") !== "free"
      });
      if (usageError) return reply({error:"USAGE_METERING_FAILED"},503);
      if (!usageResult?.accepted) return reply({error:"MONTHLY_QUOTA_EXCEEDED",limit,used:usageResult?.used ?? limit},429);
      const now = new Date().toISOString();
      await admin.from("orynqia_developer_api_keys").update({last_used_at:now}).eq("id",key.id);
      if (path === "/v1/health") return reply({ok:true,project_id:key.project_id,environment:key.environment,request_id:requestId});
      const { data: games, error: gamesError } = await admin.from("orynqia_game_catalog").select("game_key,title,description,category,access_tier,is_published").eq("is_published",true).order("sort_order");
      if (gamesError) return reply({error:"GAMES_SERVICE_UNAVAILABLE"},503);
      return reply({data:games || [],request_id:requestId});
    }
    return reply({error:"NOT_FOUND",request_id:requestId},404);
  } catch (e) {
    console.error("orynqia-api error", requestId, e);
    return reply({error:"INTERNAL_ERROR",request_id:requestId},500);
  }
});