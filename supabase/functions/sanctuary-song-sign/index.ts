// Lets the admin page listen to songs waiting for approval. POST { pass, paths } -> { urls: { path: signedUrl } }.
// The admin pass is checked in the database before anything is signed.
import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const h = { "Access-Control-Allow-Origin": "https://jonswaii.com", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type, apikey" };
Deno.serve(async (req: Request) => {
  const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...h, "content-type": "application/json" } });
  if (req.method === "OPTIONS") return new Response(null, { headers: h });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  let body: any;
  try { body = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  if (typeof body?.pass !== "string") return json({ error: "denied" }, 403);
  const { data: ok, error } = await db.rpc("admin_check", { p_pass: body.pass });
  if (error || ok !== true) return json({ error: "denied" }, 403);
  const paths = (Array.isArray(body.paths) ? body.paths : []).filter((p: unknown) => typeof p === "string").slice(0, 60);
  const urls: Record<string, string> = {};
  if (paths.length) {
    const { data } = await db.storage.from("sanctuary-songs").createSignedUrls(paths, 3600);
    for (const u of data ?? []) if (u.path && u.signedUrl) urls[u.path] = u.signedUrl;
  }
  return json({ urls });
});
