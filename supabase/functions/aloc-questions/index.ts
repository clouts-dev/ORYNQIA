import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://orynqia.name.ng",
  "https://www.orynqia.name.ng",
  "https://cbt.orynqia.name.ng",
  "https://dashboard.orynqia.name.ng",
  "https://clovenai.orynqia.name.ng",
  "https://one.orynqia.name.ng",
]);
function headersFor(req: Request) {
  const origin = req.headers.get("Origin") ?? "";
  const allowed = allowedOrigins.has(origin) || /^https:\/\/[a-z0-9-]+\.orynqia\.name\.ng$/i.test(origin);
  return {
    "Access-Control-Allow-Origin": allowed ? origin : "https://orynqia.name.ng",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}
const json = (req: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...headersFor(req), "Content-Type": "application/json", "Cache-Control": "no-store" },
});
const examMap: Record<string, string> = {
  "JAMB UTME": "jamb", "WAEC": "waec", "NECO": "neco", "Post-UTME": "post_utme",
};
function optionValue(q: Record<string, unknown>, letter: string, index: number) {
  const upper = letter.toUpperCase();
  const opts = q.options;
  if (Array.isArray(opts)) return opts[index] ?? null;
  if (opts && typeof opts === "object") {
    const o = opts as Record<string, unknown>;
    return o[letter] ?? o[upper] ?? o["option_" + letter] ?? o["option" + upper] ?? null;
  }
  const singular = q.option;
  if (singular && typeof singular === "object") {
    const o = singular as Record<string, unknown>;
    return o[letter] ?? o[upper] ?? o["option_" + letter] ?? null;
  }
  return q["option_" + letter] ?? q["option" + upper] ?? q[letter] ?? q[upper] ?? null;
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: headersFor(req) });
  if (req.method !== "POST") return json(req, { error: "method_not_allowed" }, 405);
  // Supabase validates caller JWTs at the gateway because verify_jwt is enabled.
  // Avoid a second getUser() check using a service-role secret; it rejected valid
  // gateway-authenticated sessions in this project.
  const authHeader = req.headers.get("Authorization") ?? "";
  if (!/^Bearer\s+.+/i.test(authHeader)) {
    return json(req, { error: "unauthorized", message: "Sign in with an authorised ORYNQIA administrator account to preview this external source." }, 401);
  }

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!url || !anonKey) return json(req, { error: "server_not_configured" }, 503);
  const authClient = createClient(url, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: { user }, error: userError } = await authClient.auth.getUser();
  if (userError || !user) return json(req, { error: "unauthorized" }, 401);
  const { data: adminRole, error: roleError } = await authClient
    .from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
  if (roleError || !adminRole) return json(req, { error: "admin_only", message: "Only authorised ORYNQIA administrators may preview external question sources." }, 403);

  const apiKey = Deno.env.get("ALOC_API_KEY");
  if (!apiKey) return json(req, { error: "aloc_not_configured", message: "ALOC_API_KEY is not configured in Supabase Edge Function secrets." }, 503);
  let input: Record<string, unknown>;
  try { input = await req.json(); } catch { return json(req, { error: "invalid_json" }, 400); }
  const examLabel = String(input.exam ?? "");
  const examType = examMap[examLabel];
  const subject = String(input.subject ?? "").trim().toLowerCase();
  const year = input.year === undefined || input.year === null || input.year === "" ? "" : String(input.year);
  const limit = Math.min(15, Math.max(1, Number(input.limit ?? 10) || 10));
  if (!examType) return json(req, { error: "unsupported_exam", message: "ALOC supports JAMB UTME, WAEC, NECO and Post-UTME through this connector." }, 400);
  if (!subject || subject.length > 80) return json(req, { error: "subject_required" }, 400);
  if (year && (!/^\d{4}$/.test(year) || Number(year) < 1990 || Number(year) > 2030)) return json(req, { error: "invalid_year" }, 400);

  const upstreamUrl = new URL("https://dev.aloc.com.ng/api/v1/questions");
  upstreamUrl.searchParams.set("subject", subject);
  upstreamUrl.searchParams.set("examType", examType);
  upstreamUrl.searchParams.set("contentSource", "historical");
  upstreamUrl.searchParams.set("limit", String(limit));
  if (year) upstreamUrl.searchParams.set("year", year);
  try {
    const upstream = await fetch(upstreamUrl, { headers: { "X-API-Key": apiKey, "Accept": "application/json" }, signal: AbortSignal.timeout(15000) });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const safeMessage = typeof payload?.message === "string" ? payload.message : "ALOC request failed.";
      return json(req, { error: "aloc_upstream_error", upstreamStatus: upstream.status, message: safeMessage,
        creditsRemaining: upstream.headers.get("X-Credits-Remaining"), retryAfter: upstream.headers.get("Retry-After") }, upstream.status === 429 ? 429 : 502);
    }
    const questions = Array.isArray(payload?.data) ? payload.data : [];
    const normalized = questions.map((q: Record<string, unknown>) => ({
      id: q.id, external_id: q.id === undefined || q.id === null ? null : String(q.id),
      exam: examLabel, year: Number(q.year ?? year ?? 0) || null, subject: q.subject ?? subject, topic: q.topic ?? null,
      question_text: q.text ?? q.question ?? "",
      option_a: optionValue(q, "a", 0), option_b: optionValue(q, "b", 1),
      option_c: optionValue(q, "c", 2), option_d: optionValue(q, "d", 3),
      option_e: optionValue(q, "e", 4),
      correct_option: q.correctAnswer ?? q.answer ?? null,
      explanation: q.explanation ?? q.solution ?? null,
      source_name: "ALOC", source_url: "https://questions.aloc.com.ng/",
      access_level: "admin_review", rights_status: "unverified",
      verification_status: "unverified", is_published: false,
      provenance: { provider: "ALOC", provider_provenance: q.provenance ?? null, redistribution_permission_confirmed: false },
      source_payload: q,
    })).filter((q: Record<string, unknown>) => typeof q.question_text === "string" && q.question_text.trim());
    let staged = 0, duplicates = 0;
    if (input.stage === true && normalized.length) {
      const ids = normalized.map((q: Record<string, unknown>) => q.external_id).filter((v: unknown): v is string => typeof v === "string");
      const existing = ids.length ? await admin.from("question_source_staging").select("external_id").eq("provider", "ALOC").eq("exam", examLabel).in("external_id", ids) : { data: [], error: null };
      if (existing.error) return json(req, { error: "aloc_staging_check_failed" }, 500);
      const known = new Set((existing.data ?? []).map((x: Record<string, unknown>) => String(x.external_id)));
      const fresh = normalized.filter((q: Record<string, unknown>) => !q.external_id || !known.has(String(q.external_id)));
      const rows = fresh.map((q: Record<string, unknown>) => ({
        provider: "ALOC", external_id: q.external_id, exam: q.exam, year: q.year, subject: q.subject, topic: q.topic,
        question_text: q.question_text, option_a: q.option_a, option_b: q.option_b, option_c: q.option_c, option_d: q.option_d,
        option_e: q.option_e, correct_option: q.correct_option, explanation: q.explanation, source_url: q.source_url,
        source_payload: q.source_payload, rights_status: "unverified", verification_status: "unverified", is_published: false,
      }));
      if (rows.length) {
        const inserted = await admin.from("question_source_staging").insert(rows).select("id");
        if (inserted.error) return json(req, { error: "aloc_staging_insert_failed" }, 500);
        staged = inserted.data?.length ?? rows.length;
      }
      duplicates = normalized.length - staged;
    }
    return json(req, {
      source: "ALOC", contentSource: "historical", mode: input.stage === true ? "admin_staging" : "admin_preview_only",
      student_access: false, staged, duplicates,
      licensing_notice: "Staged records remain unpublished. Confirm ALOC's commercial licence permits storage and redistribution before approval or publication.",
      questions: normalized.map(({ source_payload, ...q }: Record<string, unknown>) => q),
      pagination: payload.pagination ?? null,
      credits: { remaining: upstream.headers.get("X-Credits-Remaining"), used: upstream.headers.get("X-Credits-Used") },
    });
  } catch (error) {
    return json(req, { error: "aloc_unreachable", message: error instanceof Error ? error.message : "Unable to contact ALOC." }, 502);
  }
});