# SmartSolve — Developer README

## Overview
SmartSolve is a homework automation platform for UK secondary school students. It supports Sparx Maths, Sparx Science, Sparx Reader, Seneca, Bedrock, Dr Frost, Educake, and Carousel Learning.

---

## File Structure

```
smartsolve/
├── index.html              Homepage (hero, pricing, reviews, FAQ)
├── login.html              Login (email/Google OAuth)
├── register.html           Registration
├── reset.html              Password reset
├── dashboard.html          Main user dashboard
├── homework.html           Homework solve page
├── logins.html             Linked accounts manager
├── settings.html           Account settings (7 tabs)
├── history.html            Solve history
├── ai-image.html           AI Image Solver (Claude API)
├── contact.html            Support contact form
├── plan.html               Pricing / upgrade page
├── staff.html              Staff admin panel
│
├── css/
│   ├── main.css            Global styles, homepage
│   ├── dashboard.css       Dashboard, sidebar, topbar
│   └── auth.css            Login / register / reset
│
├── js/
│   ├── main.js             Cookie banner, animations, FAQ
│   ├── auth.js             Auth helpers (getUser, requireAuth, etc.)
│   └── dashboard.js        Sidebar, user init, settings tabs
│
├── assets/
│   └── _sidebar.html       Sidebar partial template
│
├── database/
│   └── schema.sql          PostgreSQL schema
│
└── legal/
    ├── privacy.html        Privacy Policy (UK GDPR)
    ├── terms.html          Terms of Service
    ├── cookies.html        Cookie Policy
    └── tutorial.html       How-to guide
```

---

## Demo Credentials

| Role   | Email                       | Password              |
|--------|-----------------------------|-----------------------|
| Staff  | admin@smartsolve.uk         | Duke2011!Duke2011!    |
| User   | any valid email             | any password ≥8 chars |

> **Note:** The demo uses `localStorage` for auth. In production, replace with server-side sessions (see Database section below).

---

## Getting Started (Static / Local)

This is a fully static frontend. No build step required.

1. Unzip the archive.
2. Open `index.html` in a browser, or serve with any static server:
   ```bash
   # Python
   python3 -m http.server 3000

   # Node (npx)
   npx serve .
   ```
3. Visit `http://localhost:3000`

---

## Production Setup

### Database (PostgreSQL)
1. Create a database: `createdb smartsolve`
2. Run the schema: `psql smartsolve < database/schema.sql`
3. Update the admin password hash:
   ```bash
   node -e "const b=require('bcryptjs');console.log(b.hashSync('Duke2011!Duke2011!',12))"
   # Paste the output into the INSERT at the bottom of schema.sql
   ```

### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials.
2. Create an OAuth 2.0 Client ID (Web application).
3. Add `http://localhost:3000` (dev) and your production domain to Authorised origins.
4. Set Authorised redirect URIs: `https://yourdomain.com/auth/google/callback`
5. Replace `YOUR_GOOGLE_CLIENT_ID` in `login.html` and `register.html` with your real Client ID.
6. On the backend, exchange the auth code for a token and upsert the user into the `users` table.

### Stripe (Payments)
1. Create a [Stripe](https://stripe.com) account.
2. Create a recurring price: £4.99/month.
3. Set the environment variable `STRIPE_SECRET_KEY` on your server.
4. In `plan.html`, replace the `upgradeToPremium()` function with a real call to your backend to create a Stripe Checkout session.
5. Handle the `customer.subscription.created` and `customer.subscription.deleted` webhooks to update the `users.plan` and `users.stripe_subscription_id` columns.
6. Expose a billing portal URL from `customer.billing_portal.session.create` for the Settings → Billing → Manage billing button.

### AI Image Solver (Anthropic API)
The AI Image Solver (`ai-image.html`) calls the Anthropic `/v1/messages` API directly from the browser using Claude claude-sonnet-4-20250514.
- In production, **proxy this through your backend** — never expose an Anthropic API key in client-side code.
- Create a `/api/solve-image` endpoint that accepts base64 image data and forwards to Anthropic.
- Set `ANTHROPIC_API_KEY` as a server environment variable.

### Email (Support & Password Reset)
- Configure an SMTP provider (e.g. Mailgun, Resend, SendGrid).
- Outgoing email address: `support@smartsolve.uk`
- Send password reset links with a signed, time-limited token (30 min expiry). Store the SHA-256 hash in `password_resets.token_hash`.

---

## Suspicious Account Detection

SmartSolve auto-flags accounts when **3 or more** of the following rules fire. A PostgreSQL trigger (`trg_auto_flag`) handles this automatically.

| Rule ID         | Trigger condition                                                          |
|-----------------|---------------------------------------------------------------------------|
| `fast_solve`    | Average time per question < 30 seconds                                    |
| `ip_flood`      | 5 or more distinct IP addresses logging in within any 60-minute window    |
| `volume_abuse`  | More than 50 solve requests in any 24-hour period                         |
| `repeat_submit` | Same homework submitted 3 or more times within 5 minutes                  |
| `sharing_pattern` | Two or more user IDs using the same IP at the same platform credential  |
| `rapid_register` | Account created and 10+ solves run within the first hour                 |

Flagged accounts are visible in `staff.html` → Flagged. Staff can unlock, clear the flag, or keep the account locked pending review.

---

## Staff Panel

Access: `staff.html` (requires staff-role account).

Default staff login: `admin@smartsolve.uk` / `Duke2011!Duke2011!`

Features:
- **Dashboard** — user count, premium count, MRR, flagged count, recent registrations.
- **All Users** — searchable table, lock/unlock, flag/clear.
- **Flagged Accounts** — dedicated review queue.
- **Update Log** — post and delete homepage changelog entries.
- **Support Tickets** — view and close tickets submitted via contact.html.
- **API Management** — reveal/rotate shared and premium API keys.

---

## Session Security (Production Checklist)
- [ ] Replace localStorage auth with httpOnly, secure, SameSite=Strict session cookies.
- [ ] Implement CSRF tokens on all state-mutating endpoints.
- [ ] Enable rate limiting on login (5 attempts / 15 min per IP).
- [ ] Serve all pages over HTTPS with HSTS.
- [ ] Set Content-Security-Policy headers.
- [ ] Rotate platform-credential encryption keys quarterly.

---

## Support

Contact: support@smartsolve.uk  
SmartSolve © 2026 · Made with ❤️ in Essex
