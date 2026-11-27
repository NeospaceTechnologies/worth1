// Shared access-code logic. A code is WO-PPPPPP-SSSSSS:
//   PPPPPP = 6 characters derived from the Stripe Checkout Session id (or random, for manual codes)
//   SSSSSS = first 6 characters of HMAC-SHA256(ACCESS_SECRET, PPPPPP)
// No database is needed: any code can be checked by recomputing its signature.
import crypto from 'node:crypto';

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 symbols, no I, O, 0, 1
function b32(buf, n) {
  let bits = 0, val = 0, out = '';
  for (const byte of buf) {
    val = ((val << 8) | byte) & 0xffff; bits += 8;
    while (bits >= 5 && out.length < n) { out += ALPHA[(val >>> (bits - 5)) & 31]; bits -= 5; }
    if (out.length >= n) break;
  }
  return out;
}
export function secret() {
  const s = process.env.ACCESS_SECRET;
  if (!s || s.length < 24) throw new Error('ACCESS_SECRET is missing or shorter than 24 characters');
  return s;
}
export const sig = payload => b32(crypto.createHmac('sha256', secret()).update(payload).digest(), 6);
export const codeFromSeed = seed => { const p = b32(crypto.createHash('sha256').update(String(seed)).digest(), 6); return `WO-${p}-${sig(p)}`; };
export const randomCode = () => codeFromSeed(crypto.randomBytes(16).toString('hex'));
export function isValid(code) {
  const m = /^WO-([A-Z0-9]{6})-([A-Z0-9]{6})$/.exec(String(code || '').toUpperCase().trim());
  if (!m) return false;
  const a = Buffer.from(sig(m[1])), b = Buffer.from(m[2]);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
export const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
