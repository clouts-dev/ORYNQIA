import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "https://orynqia.name.ng",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const authorization = req.headers.get("Authorization");
    if (!supabaseUrl || !anonKey || !authorization?.startsWith("Bearer ")) {
      return json({ error: "Sign-in required." }, 401);
    }

    const supabase = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } }
    });
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return json({ error: "Your session is invalid." }, 401);

    const body = await req.json();
    const values = [body.from_lat, body.from_lng, body.to_lat, body.to_lng].map(Number);
    if (values.some(v => !Number.isFinite(v)) ||
        Math.abs(values[0]) > 90 || Math.abs(values[2]) > 90 ||
        Math.abs(values[1]) > 180 || Math.abs(values[3]) > 180) {
      return json({ error: "Invalid route coordinates." }, 400);
    }

    const [fromLat, fromLng, toLat, toLng] = values;
    const orsKey = Deno.env.get("ORS_API_KEY");
    let provider: string;
    let distanceMeters: number;
    let durationSeconds: number;
    let geometry: number[][];

    if (orsKey) {
      // HeiGIT's current ORS base path; api.openrouteservice.org is deprecated.
      const response = await fetch(
        "https://api.heigit.org/openrouteservice/v2/directions/driving-car/geojson",
        {
          method: "POST",
          headers: { "Authorization": orsKey, "Content-Type": "application/json" },
          body: JSON.stringify({
            coordinates: [[fromLng, fromLat], [toLng, toLat]],
            instructions: false
          }),
          signal: AbortSignal.timeout(15000)
        }
      );
      if (!response.ok) {
        const providerMessage = (await response.text()).slice(0, 500);
        console.error("ORS directions failed", response.status, providerMessage);
        return json({
          error: response.status === 401 || response.status === 403
            ? "The routing provider rejected its API key. Check ORS_API_KEY in Supabase."
            : "The road-routing provider is temporarily unavailable.",
          provider_status: response.status
        }, 502);
      }
      const data = await response.json();
      const feature = data.features?.[0];
      const summary = feature?.properties?.summary;
      const coordinates = feature?.geometry?.coordinates;
      if (!summary || !Array.isArray(coordinates) || coordinates.length < 2) {
        return json({ error: "No drivable road route was found between these points." }, 404);
      }
      provider = "openrouteservice";
      distanceMeters = Number(summary.distance);
      durationSeconds = Number(summary.duration);
      geometry = coordinates.map((point: number[]) => [Number(point[1]), Number(point[0])]);
    } else {
      // Development-only fallback. It must never be treated as commercial routing.
      const routeUrl = "https://router.project-osrm.org/route/v1/driving/" +
        fromLng + "," + fromLat + ";" + toLng + "," + toLat +
        "?overview=full&geometries=geojson&steps=false";
      const response = await fetch(routeUrl, {
        headers: { "User-Agent": "ORYNQIA-Delivery-Tracking/1.0" },
        signal: AbortSignal.timeout(15000)
      });
      if (!response.ok) return json({ error: "Development routing service is unavailable." }, 502);
      const data = await response.json();
      const route = data.routes?.[0];
      if (data.code !== "Ok" || !route) {
        return json({ error: "No drivable road route was found between these points." }, 404);
      }
      provider = "osrm-demo-testing-only";
      distanceMeters = Number(route.distance);
      durationSeconds = Number(route.duration);
      geometry = route.geometry.coordinates.map((point: number[]) => [Number(point[1]), Number(point[0])]);
    }

    if (!Number.isFinite(distanceMeters) || distanceMeters <= 0 ||
        !Number.isFinite(durationSeconds) || durationSeconds < 0 ||
        !geometry.every(point => point.length === 2 && point.every(Number.isFinite))) {
      return json({ error: "The routing provider returned invalid route data." }, 502);
    }

    return json({
      provider,
      distance_km: Math.round(distanceMeters / 10) / 100,
      eta_minutes: Math.ceil(durationSeconds / 60),
      geometry,
      production_ready: provider === "openrouteservice",
      notice: provider === "openrouteservice" ? null :
        "Development route only. Configure ORS_API_KEY before commercial launch."
    });
  } catch (error) {
    console.error("delivery-road-route error", error);
    return json({ error: "Unable to calculate road route. Please try again." }, 500);
  }
});