/* ORYNQIA shared dashboard inactivity timeout
   Idle limit: 15 minutes. Warning: final 60 seconds.
   Runs only when a Supabase-authenticated session exists.
*/
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const SUPABASE_URL = "https://mekiuquhbnorwigijsqa.supabase.co";
const SUPABASE_KEY = "sb_publishable_9hi8b3lyf-V3XGnJRa0u2g_UWiLNOsF";
const IDLE_LIMIT = 15 * 60 * 1000;
const WARNING_WINDOW = 60 * 1000;
const ACTIVITY_KEY = "orynqia_dashboard_last_activity_v1";
const ACTIVITY_COOKIE = "orynqia_dashboard_last_activity";
const loginUrl = () => "https://one.orynqia.name.ng/auth.html?mode=login&return=" + encodeURIComponent(location.origin + location.pathname + location.search);
const client = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
});
let active = false, warning = null, tick = null, lastWrite = 0, signingOut = false;
const now = () => Date.now();
const readActivity = () => {
  try { const m = document.cookie.match(new RegExp("(?:^|; )" + ACTIVITY_COOKIE + "=([^;]*)")); const shared = m ? Number(decodeURIComponent(m[1])) : 0; return shared || Number(localStorage.getItem(ACTIVITY_KEY)) || now(); } catch { return now(); }
};
async function rejectStaleSession(session) {
  if (!session?.access_token) return false;
  const markerMatch = document.cookie.match(/(?:^|; )orynqia_logout_at=([^;]*)/);
  const marker = markerMatch ? Number(decodeURIComponent(markerMatch[1])) : 0;
  if (!marker) return false;
  try {
    const encoded = session.access_token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(encoded));
    if (Number(payload.iat || 0) < marker) {
      await client.auth.signOut({ scope: "local" });
      location.replace(loginUrl());
      return true;
    }
  } catch (e) { console.warn("ORYNQIA shared sign-out validation:", e); }
  return false;
}
const writeActivity = (force = false) => {
  const t = now();
  if (!force && t - lastWrite < 4000) return;
  lastWrite = t;
  try { localStorage.setItem(ACTIVITY_KEY, String(t)); } catch {}
  try { document.cookie = ACTIVITY_COOKIE + "=" + t + "; Domain=.orynqia.name.ng; Path=/; Max-Age=86400; SameSite=Lax; Secure"; } catch {}
};
function buildWarning() {
  if (warning) return warning;
  const style = document.createElement("style");
  style.textContent = ".orynqia-idle-shade{position:fixed;inset:0;z-index:2147483000;background:rgba(4,12,28,.72);display:grid;place-items:center;padding:18px}.orynqia-idle-card{width:min(420px,100%);background:#fff;color:#172b43;border-radius:16px;padding:24px;box-shadow:0 24px 80px #0006;font:14px/1.5 system-ui,sans-serif}.orynqia-idle-card h2{font-size:20px;margin:0 0 8px}.orynqia-idle-card p{color:#536579;margin:0 0 16px}.orynqia-idle-actions{display:flex;gap:9px;flex-wrap:wrap}.orynqia-idle-actions button{border:0;border-radius:9px;padding:11px 15px;font-weight:800;cursor:pointer}.orynqia-idle-stay{background:#075bd8;color:#fff}.orynqia-idle-out{background:#edf1f6;color:#26384c}.orynqia-idle-count{font-variant-numeric:tabular-nums;font-weight:900;color:#075bd8}";
  document.head.appendChild(style);
  const shade = document.createElement("div");
  shade.className = "orynqia-idle-shade";
  shade.hidden = true;
  shade.innerHTML = '<section class="orynqia-idle-card" role="alertdialog" aria-modal="true" aria-labelledby="orynqia-idle-title"><h2 id="orynqia-idle-title">Are you still there?</h2><p>You will be signed out soon because your dashboard has been inactive. Your account is protected by automatic sign-out.</p><p>Automatic sign-out in <span class="orynqia-idle-count" id="orynqia-idle-count">60</span> seconds.</p><div class="orynqia-idle-actions"><button class="orynqia-idle-stay" id="orynqia-idle-stay" type="button">Stay signed in</button><button class="orynqia-idle-out" id="orynqia-idle-out" type="button">Sign out now</button></div></section>';
  document.body.appendChild(shade);
  shade.querySelector("#orynqia-idle-stay").addEventListener("click", () => { writeActivity(true); shade.hidden = true; });
  shade.querySelector("#orynqia-idle-out").addEventListener("click", signOut);
  warning = shade;
  return shade;
}
async function signOut() {
  if (signingOut) return;
  signingOut = true;
  if (tick) clearInterval(tick);
  // Mark this browser as signed out across ORYNQIA subdomains before revoking tokens.
  try { document.cookie = "orynqia_logout_at=" + Math.floor(now() / 1000) + "; Domain=.orynqia.name.ng; Path=/; Max-Age=31536000; SameSite=Lax; Secure"; } catch {}
  try { const result = await client.auth.signOut({ scope: "global" }); if (result?.error) await client.auth.signOut({ scope: "local" }); } catch (e) { console.warn("ORYNQIA sign-out:", e); try { await client.auth.signOut({ scope: "local" }); } catch {} }
  try { document.cookie = ACTIVITY_COOKIE + "=; Domain=.orynqia.name.ng; Path=/; Max-Age=0; SameSite=Lax; Secure"; } catch {}
  location.replace(loginUrl());
}
function showWarning(remaining) {
  const el = buildWarning();
  el.hidden = false;
  const count = el.querySelector("#orynqia-idle-count");
  if (count) count.textContent = String(Math.max(0, Math.ceil(remaining / 1000)));
}
function hideWarning() { if (warning) warning.hidden = true; }
function checkIdle() {
  if (!active || signingOut) return;
  const idle = now() - readActivity();
  if (idle >= IDLE_LIMIT) signOut();
  else if (idle >= IDLE_LIMIT - WARNING_WINDOW) showWarning(IDLE_LIMIT - idle);
  else hideWarning();
}
function start() {
  if (active) return;
  active = true;
  writeActivity(true);
  const activity = () => { if (!active) return; writeActivity(); hideWarning(); };
  ["pointerdown","keydown","touchstart","scroll","click"].forEach(ev => window.addEventListener(ev, activity, { passive: true }));
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      checkIdle();
      client.auth.getSession().then(({ data, error }) => {
        if (!error && data?.session) rejectStaleSession(data.session);
      }).catch(e => console.warn("ORYNQIA session recheck:", e));
    }
  });
  window.addEventListener("storage", e => { if (e.key === ACTIVITY_KEY) hideWarning(); });
  try {
    const channel = new BroadcastChannel("orynqia-dashboard-activity");
    ["pointerdown","keydown","touchstart","scroll","click"].forEach(ev => window.addEventListener(ev, () => channel.postMessage({ type: "activity", at: now() }), { passive: true }));
    channel.onmessage = e => { if (e.data?.type === "activity") { writeActivity(true); hideWarning(); } };
  } catch {}
  tick = setInterval(checkIdle, 1000);
}
// Catch logout controls consistently across every dashboard using this shared script.
document.addEventListener("click", event => {
  const control = event.target?.closest?.("button,a,[role='button'],input[type='button'],input[type='submit']");
  if (!control) return;
  const id = String(control.id || "").toLowerCase();
  const label = [control.getAttribute("aria-label") || "", control.getAttribute("title") || "", control.textContent || "", control.value || ""].join(" ").toLowerCase().replace(/\\s+/g, " ").trim();
  if (id === "signoutothers" || /sign out (other|all other)|other sessions/.test(label)) return;
  const isLogout = /^(logout|log out|sign out|signout)$/.test(id) || /^(log ?out|sign ?out)( now| of this device)?$/.test(label);
  if (!isLogout) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  signOut();
}, true);
client.auth.onAuthStateChange((event, session) => {
  if (session?.user) {
    // Defer Supabase calls until after its auth callback completes.
    if (document.cookie.includes("orynqia_logout_at=")) {
      setTimeout(() => rejectStaleSession(session).then(stale => { if (!stale) start(); }), 0);
    } else start();
  }
  if (event === "SIGNED_OUT" && active && !signingOut) location.replace(loginUrl());
});
client.auth.getSession().then(async ({ data, error }) => {
  if (!error && data?.session?.user) {
    if (!await rejectStaleSession(data.session)) start();
  }
}).catch(e => console.warn("ORYNQIA inactivity monitor could not initialize:", e));
