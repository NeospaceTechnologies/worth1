# WorthOne: launch kit

Everything you need to sell WorthOne with Stripe and access codes. No sign-up, no email, no database.

```
site/                      ← upload this folder to Netlify
  index.html               sales page (edit the 3 lines at the top)
  app/index.html           the WorthOne app (asks for an access code)
  success.html             page buyers land on after paying; shows their code
  privacy.html, terms.html drafts: fill in the [brackets] and review
  assets/                  logo, favicon, social preview image
  netlify/functions/       claim-code (after payment) and verify-code (in the app)
  netlify.toml
tools/make-codes.mjs       make codes by hand (gifts, affiliates, giveaways)
marketing/images/          ready-to-post social images
```

## How the access code works

1. The buyer pays through your **Stripe Payment Link**.
2. Stripe sends them to `https://YOURSITE/success.html?session_id=...`.
3. `claim-code` asks Stripe whether that checkout is paid, then shows a code like `WO-K7Q2MX-9TR4FA`. The same purchase always shows the same code.
4. The buyer opens the app and enters the code. `verify-code` checks it once; after that the app works on that device without asking again.
5. After inactivity the app locks itself. Buyers unlock with a PIN (if they set one) or their code.

Codes are signed with your secret, so there is no database to run. You cannot switch off a single code once it is issued; if codes get shared widely, change `ACCESS_SECRET` (old codes stop working on new devices) and email existing buyers new codes made with `tools/make-codes.mjs`.

## Set up (about 30 minutes)

### 1. Stripe
1. Stripe Dashboard → **Product catalogue** → add product **WorthOne – Lifetime access**, one-time price (for example CAD 49).
2. **Payment Links** → create a link for that price.
3. In the link's **After payment** settings choose **Don't show confirmation page → Redirect customers to your website** and enter:
   `https://YOURSITE/success.html?session_id={CHECKOUT_SESSION_ID}`
   (type `{CHECKOUT_SESSION_ID}` exactly; Stripe fills it in.)
4. Copy the Payment Link URL (`https://buy.stripe.com/...`) and its id (`plink_...`).
5. **Developers → API keys** → create a **restricted key** with *Checkout Sessions: Read* only. Use this, not your full secret key.

### 2. Netlify
1. Edit `site/index.html`: set `BUY_URL`, `SUPPORT_EMAIL` and the price at the top.
2. Netlify → **Add new site → Import an existing project** → GitHub → this repository. Set **Base directory** to `site` (leave the build command empty; the publish directory comes from `site/netlify.toml`). Every push to the main branch redeploys. (Or **Deploy manually** and drag the `site` folder in.)
3. **Site configuration → Environment variables**, add:
   | Name | Value |
   |---|---|
   | `STRIPE_SECRET_KEY` | the restricted key (`rk_live_...`) |
   | `ACCESS_SECRET` | a long random string, 32+ characters. Keep it secret and never change it casually |
   | `STRIPE_PAYMENT_LINK_ID` | optional: your `plink_...`, so only WorthOne payments give codes |
4. Redeploy. Add your own domain under **Domain management** (HTTPS is automatic).

### 2b. Or Vercel (instead of Netlify)
1. Vercel → **Add New → Project** → import this repository.
2. **Settings → Build and Deployment → Root Directory** = `site`. Framework preset: **Other**, no build command. (Without this you get a 404.)
3. **Settings → Environment Variables**: the same three variables as above, then **Redeploy**.
4. **Domains**: connect `www.yourdomain` to Production and redirect the bare domain to it.

`site/api/` and `site/vercel.json` make the same functions work on Vercel; codes are identical on both hosts if `ACCESS_SECRET` is the same.

### 3. Test before you launch
1. Switch Stripe to **Test mode**, make a test Payment Link with the same redirect, use a `rk_test_` key, and pay with card `4242 4242 4242 4242`.
2. Check: you land on success.html, see a code, "Open WorthOne now" unlocks the app.
3. Enter a wrong code in the app: it must be refused.
4. Switch back to live keys and the live Payment Link.

### Make codes by hand
```
ACCESS_SECRET=the-same-secret-as-netlify node tools/make-codes.mjs 25
```
Use for giveaways, reviewers, affiliates or refunds-then-repurchase.

### Use the app yourself without a code
In `site/app/index.html` set `REQUIRED: false` in the `ACCESS` line, or just make yourself a code.

## Before going live: check these
- Fill in `privacy.html` and `terms.html` and have them reviewed.
- The sales page promises **a 30-day refund** and **all future updates**. Keep those only if you will honour them.
- Keep claims factual. The app reads PDF, Word (.docx/.odt), Excel/ODS/Numbers, CSV/TSV/TXT, HTML, RTF, OFX/QFX/QBO, zip files, and photos or screenshots (text recognition). The PDF layouts it knows exactly are RBC and Vancity Visa; other PDFs, Word files and photos go through a general reader, and the user confirms the columns before import. Older Word .doc, Apple Pages, HEIC and TIFF files are refused with instructions.
- Photos and scanned PDFs load a text-recognition engine (tesseract.js) from a public CDN the first time; images are still read only in the browser. Make sure the privacy page and the app's "Data & privacy" text say this.
- Add your own real screenshots once you have a demo dataset (never use a real person's statements).
