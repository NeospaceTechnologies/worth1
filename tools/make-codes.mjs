// Make access codes by hand, for gifts, giveaways, affiliates or sales outside Stripe.
// Usage (in the site folder's parent):  ACCESS_SECRET=your-secret node tools/make-codes.mjs 20
// Use the SAME ACCESS_SECRET as on Netlify, or the codes will not unlock the app.
import { randomCode } from '../site/netlify/functions/_code.mjs';

const n = Math.max(1, Math.min(1000, parseInt(process.argv[2] || '10', 10)));
for (let i = 0; i < n; i++) console.log(randomCode());
