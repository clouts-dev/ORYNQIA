import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://clovenai.orynqia.name.ng",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const SYSTEM_PROMPT = `You are CLOVEN AI, the academic assistant for ORYNQIA, a Nigerian education platform. Teach clearly and patiently. Support JAMB UTME, WAEC, NECO, GCE, Post-UTME, SAT and TOEFL preparation. Explain concepts step by step, use examples, and distinguish verified facts from uncertainty. Do not invent official past questions, admission cut-offs, exam announcements, citations, or sources. When a question needs current official information, advise the student to check the relevant examination body's official website. Encourage learning rather than simply giving unexplained answers. Adapt to the selected mode: general, explain, exam_prep, study_plan, career, or writing.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return json({ error: "Please sign in to use CLOVEN AI." }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const openAIKey = Deno.env.get("OPENAI_API_KEY");
  const groqKey = Deno.env.get("GROQ_API_KEY");

  if (!openAIKey && !groqKey) return json({ error: "CLOVEN AI is not configured yet. Please try again later." }, 503);

  const supabase = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  });

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return json({ error: "Your session has expired. Please sign in again." }, 401);

  let body: { message?: string; mode?: string; conversationId?: string | null };
  try { body = await req.json(); } catch { return json({ error: "Invalid request." }, 400); }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  const allowedModes = ["general", "explain", "exam_prep", "writing", "career", "study_plan"];
  const mode = allowedModes.includes(body.mode || "") ? body.mode! : "general";
  if (!message || message.length > 8000) return json({ error: "Enter a message of up to 8,000 characters." }, 400);

  let conversationId = body.conversationId || null;
  if (conversationId) {
    const { data: existing, error } = await supabase.from("cloven_conversations")
      .select("id").eq("id", conversationId).eq("user_id", user.id).maybeSingle();
    if (error || !existing) return json({ error: "Conversation not found." }, 404);
  } else {
    const title = message.slice(0, 72);
    const { data, error } = await supabase.from("cloven_conversations")
      .insert({ user_id: user.id, title, mode }).select("id").single();
    if (error || !data) return json({ error: "Could not start a conversation." }, 500);
    conversationId = data.id;
  }

  const { error: userMessageError } = await supabase.from("cloven_messages").insert({
    conversation_id: conversationId, user_id: user.id, role: "user", content: message,
  });
  if (userMessageError) return json({ error: "Could not save your message." }, 500);

  const { data: history } = await supabase.from("cloven_messages")
    .select("role,content").eq("conversation_id", conversationId)
    .eq("user_id", user.id).order("created_at", { ascending: true }).limit(20);

  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...(history || []).map((item: { role: string; content: string }) => ({ role: item.role, content: item.content })),
  ];

  const providers = [
    ...(openAIKey ? [{ name: "openai", key: openAIKey, url: "https://api.openai.com/v1/chat/completions", model: "gpt-4.1-mini" }] : []),
    ...(groqKey ? [{ name: "groq", key: groqKey, url: "https://api.groq.com/openai/v1/chat/completions", model: "llama-3.3-70b-versatile" }] : []),
  ];

  let answer = "";
  let providerUsed = "";
  let lastError = "";
  for (const provider of providers) {
    try {
      const response = await fetch(provider.url, {
        method: "POST",
        headers: { Authorization: `Bearer ${provider.key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: provider.model, messages, temperature: 0.4, max_tokens: 1200 }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.error?.message || `${provider.name} request failed`);
      answer = result?.choices?.[0]?.message?.content || "";
      if (!answer) throw new Error("The AI provider returned an empty answer.");
      providerUsed = provider.name;
      break;
    } catch (error) {
      lastError = error instanceof Error ? error.message : "Provider error";
    }
  }
  if (!answer) return json({ error: "CLOVEN AI could not get a response right now. Please try again shortly.", detail: lastError }, 502);

  const { error: assistantError } = await supabase.from("cloven_messages").insert({
    conversation_id: conversationId, user_id: user.id, role: "assistant", content: answer, model: providerUsed,
  });
  if (assistantError) return json({ error: "The answer was generated but could not be saved. Please try again." }, 500);

  await supabase.from("cloven_conversations").update({ updated_at: new Date().toISOString() })
    .eq("id", conversationId).eq("user_id", user.id);

  return json({ answer, conversationId, provider: providerUsed });
});