// Vercel version of netlify/functions/verify-code.mjs (same logic, same codes).
// POST /api/verify-code  { "code": "WO-XXXXXX-XXXXXX" }  ->  { "valid": true|false }
import verify from '../netlify/functions/verify-code.mjs';
export const POST = verify;
export const GET = verify;
