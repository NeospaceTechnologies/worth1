// Vercel version of netlify/functions/claim-code.mjs (same logic, same codes).
// GET /api/claim-code?session_id=cs_...
import claim from '../netlify/functions/claim-code.mjs';
export const GET = claim;
