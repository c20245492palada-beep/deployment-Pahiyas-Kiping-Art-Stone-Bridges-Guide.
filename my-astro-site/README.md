# Kiping & Stone

Astro travel guide for Lucban and Tayabas, Quezon.

## Pages

- `/`: destination overview and featured highlights.
- `/landmarks`: heritage sites and attractions.
- `/festivals`: festivals, cultural events, and visitor etiquette.
- `/visit`: travel information and visitor inquiry form.

## Run locally

```powershell
npm install
Copy-Item .env.example .env
```

Add your Resend key and email addresses to `.env`, then start the site:

```powershell
npm run dev
```

The contact form needs these server-side environment variables:

- `RESEND_API_KEY`: API key from Resend.
- `CONTACT_TO_EMAIL`: inbox that receives contact messages.
- `CONTACT_FROM_EMAIL`: sender address verified with Resend. Resend's test sender can only deliver to the account owner; verify a domain to send to other inboxes.

The shared `ContactForm.astro` uses `/api/contact`. The API key is used only by the server; the route validates submitted fields and rejects submissions that fill the hidden honeypot field. Do not add a `PUBLIC_` prefix or commit `.env`.

## Build and deploy

Run `npm run build` to create the production output. The project uses the Vercel adapter; add the same three environment variables in the Vercel project settings and redeploy. A successful form submission redirects to `/thank-you`.
