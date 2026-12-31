# Solomon Bharat — wholesale marketplace for handmade India

Faire-style B2B site: **Curated** (Solomon's own products) + **Brand marketplace** + **Agents** (branded PDF catalogues) + **Buyers** (wholesale pricing after sign-up) + one **Admin** dashboard with AI assistant in every panel.

## What is built
| Area | Features |
|---|---|
| Buyers | Sign-up (business + country-specific verification ID), wholesale prices, quantity tiers, MOQ, variants, customisation, sample orders, cart/checkout (always DDP), RFQ "request a product", wishlist, reviews, order tracking |
| Brands | Apply → verified → list products, orders (accept → ship to Solomon hub), RFQ quotes, payouts, brand profile, own referral link (0% commission on own buyers) |
| Agents | Apply → approved, agent rates, catalogue builder (tick products, set markup) → branded PDF with their logo/company |
| Admin | Dashboard (overview, growth, finance, ops, marketplace, product, retention), approvals, products + CSV import, orders, payouts, RFQs, buyers, taxonomy, outbox, audit log, settings |
| Commission | On order value: 25% first order, 15% repeat, 0% for brand-referred buyers (per-brand overrides in Admin → Brands) |

## Run on your computer
```bash
cp .env.example .env      # fill DATABASE_URL and AUTH_SECRET
npm install
npm run db:push
npm run db:seed           # demo data (admin@solomonbharat.com / admin12345, demo users: demo12345)
npm run dev
```

## Go live (non-technical steps)
1. **Database**: create a free Postgres at neon.tech (or supabase.com). Copy its connection string.
2. **Code**: push this repo to GitHub (already done).
3. **Host**: on vercel.com → New Project → import the repo. Add environment variables from `.env.example`:
   `DATABASE_URL`, `AUTH_SECRET` (any long random text), `APP_URL` (your domain), `ADMIN_EMAIL`.
4. **Create tables + base data** (once, from your computer or Vercel shell):
   `npm run db:push` then `SEED_DEMO=0 ADMIN_PASSWORD='choose-a-strong-one' npm run db:seed`
   (this loads states, art forms, categories and ONLY your admin — no demo data).
5. **Payments**: add `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET`. **Never** set `ALLOW_TEST_PAYMENTS` on the live site.
6. **Email**: add `RESEND_API_KEY` + `EMAIL_FROM`. **WhatsApp**: `WHATSAPP_TOKEN` + `WHATSAPP_PHONE_ID`. Until set, messages are saved in Admin → Outbox.
7. **AI assistant**: add `ANTHROPIC_API_KEY` (without it a built-in analyst answers from your live numbers).
8. **Images** (Vercel can't store uploads): use Cloudflare R2 — create a bucket, turn on its public address, make an API token, then add `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` and `R2_PUBLIC_URL` (e.g. `https://pub-xxxx.r2.dev` or `https://img.yourdomain.com`). Cloudinary (`CLOUDINARY_CLOUD_NAME` + `CLOUDINARY_UPLOAD_PRESET`) still works as a fallback. Photos are shrunk in the browser to 2000px before upload.
9. **Your products**: Admin → Products → Import CSV (template is on that page).
10. Have a lawyer/CA review Terms, Privacy, Returns, Shipping (copy in `src/lib/content.ts`) — drafts, not legal advice.

## Notes
- Demo data can be removed any time: Admin → Settings → "Delete all demo data".
- Commission, agent discount, shipping rates and FX are editable in Admin → Settings.

## Site address
The public address is set by the `APP_URL` environment variable in Vercel (currently https://solomon-bharat-2027.vercel.app). It drives the sitemap, canonical links and social previews, so update it and redeploy when a custom domain is added.

## Secrets
DATABASE_URL and AUTH_SECRET live only in Vercel (Settings, Environment Variables). Rotate them there and redeploy; never put them in the repo or in chat.
