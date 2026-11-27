// POST /.netlify/functions/verify-code  { "code": "WO-XXXXXX-XXXXXX" }  ->  { "valid": true|false }
// Called once by the app when a buyer enters their code.
import { isValid, json } from './_code.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json({ valid: false }, 405);
  try {
    const { code } = await req.json();
    return json({ valid: isValid(code) });
  } catch (e) {
    return json({ valid: false }, 400);
  }
};
