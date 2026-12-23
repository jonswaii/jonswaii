// Stripe webhook: the only thing allowed to switch a tenancy on or off, or unlock a paid course.
// Courses: sanctuary_course_links maps a Stripe payment link (plink_...) to a course id.
// Deploy with verify_jwt=false; every request must carry a valid Stripe signature.
// Secrets (set in Supabase, never in this repo): STRIPE_WEBHOOK_SECRET, SANCTUARY_PAYMENT_LINK (plink_...).
import { createClient } from "npm:@supabase/supabase-js@2.121.0";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const enc = new TextEncoder();
async function valid(raw: string, header: string | null, secret: string) {
  if (!header) return false;
  const parts = header.split(",").map((p) => p.split("=", 2));
  const t = parts.find((p) => p[0] === "t")?.[1];
  if (!t || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  for (const [k, v] of parts) {
    if (k !== "v1" || !/^[0-9a-f]{64}$/.test(v)) continue;
    const sig = Uint8Array.from(v.match(/../g)!, (h) => parseInt(h, 16));
    if (await crypto.subtle.verify("HMAC", key, sig, enc.encode(`${t}.${raw}`))) return true;
  }
  return false;
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
Deno.serve(async (req) => {
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET"), plink = Deno.env.get("SANCTUARY_PAYMENT_LINK");
  if (!secret) return new Response("not configured", { status: 503 });
  const raw = await req.text();
  if (req.method !== "POST" || !(await valid(raw, req.headers.get("stripe-signature"), secret))) return new Response("bad signature", { status: 400 });
  const ev = JSON.parse(raw), o = ev.data.object, now = new Date().toISOString();
  let error = null;
  if ((ev.type === "checkout.session.completed" || ev.type === "checkout.session.async_payment_succeeded") && o.mode === "payment") {
    if (o.payment_status !== "paid" || !o.payment_link || !UUID.test(o.client_reference_id ?? "")) return new Response("ignored");
    const { data: link, error: e } = await db.from("sanctuary_course_links").select("course").eq("payment_link", o.payment_link).maybeSingle();
    if (e) return new Response("retry", { status: 500 });
    if (!link) return new Response("ignored");
    ({ error } = await db.from("sanctuary_purchases").upsert({ user_id: o.client_reference_id, course: link.course, source: "stripe", stripe_session: o.id, payment_intent: o.payment_intent, amount: o.amount_total, revoked: false }));
  } else if (ev.type === "charge.refunded" && o.refunded && o.payment_intent) {
    ({ error } = await db.from("sanctuary_purchases").update({ revoked: true }).eq("payment_intent", o.payment_intent));
  } else if (ev.type === "checkout.session.completed") {
    // other products on this Stripe account must never grant a tenancy
    if (!plink || o.payment_link !== plink || o.mode !== "subscription" || o.payment_status !== "paid" || !UUID.test(o.client_reference_id ?? "")) return new Response("ignored");
    const { data: cur, error: e } = await db.from("sanctuary_tenants").select("status,stripe_subscription").eq("user_id", o.client_reference_id).maybeSingle();
    if (e) return new Response("retry", { status: 500 });
    if (cur && cur.stripe_subscription === o.subscription) return new Response("ok"); // redelivery
    if (cur && ["active", "trialing"].includes(cur.status)) { console.error("second subscription for an active tenant", o.id); return new Response("ok"); }
    ({ error } = await db.from("sanctuary_tenants").upsert({ user_id: o.client_reference_id, status: "active", stripe_customer: o.customer, stripe_subscription: o.subscription, current_period_end: null, updated_at: now }));
  } else if (ev.type === "customer.subscription.updated" || ev.type === "customer.subscription.deleted") {
    const end = o.current_period_end ?? o.items?.data?.[0]?.current_period_end;
    ({ error } = await db.from("sanctuary_tenants").update({ status: o.status, current_period_end: end ? new Date(end * 1000).toISOString() : null, updated_at: now }).eq("stripe_subscription", o.id));
  }
  return error ? new Response("retry", { status: 500 }) : new Response("ok");
});
