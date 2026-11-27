// GET /.netlify/functions/claim-code?session_id=cs_...
// Called by success.html after Stripe redirects the buyer back. Confirms with Stripe that the
// Checkout Session is paid, then returns that buyer's access code. The same session always
// gets the same code, so refreshing the page is safe.
import { codeFromSeed, json } from './_code.mjs';

export default async (req) => {
  try {
    const id = new URL(req.url).searchParams.get('session_id') || '';
    if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(id)) return json({ error: 'Missing or invalid session id.' }, 400);
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) return json({ error: 'Server is not configured (STRIPE_SECRET_KEY).' }, 500);
    const r = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${key}` } });
    if (!r.ok) return json({ error: 'We could not find that payment.' }, 404);
    const s = await r.json();
    if (s.payment_status !== 'paid') return json({ error: 'This payment is not complete yet. Refresh in a minute.' }, 402);
    // Optional: only accept sessions from your WorthOne Payment Link (plink_...).
    const want = process.env.STRIPE_PAYMENT_LINK_ID;
    if (want && s.payment_link !== want) return json({ error: 'This payment is not for WorthOne.' }, 403);
    return json({ code: codeFromSeed(s.id) });
  } catch (e) {
    return json({ error: 'Something went wrong. Contact support with your Stripe receipt.' }, 500);
  }
};
