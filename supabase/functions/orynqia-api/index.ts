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
      const scopes = Array.isArray(body.scopes) ? body.scopes.filter((s: unknown) => ["platform:ping","games:read"].includes(String(s))) : ["platform:ping","games:read"];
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