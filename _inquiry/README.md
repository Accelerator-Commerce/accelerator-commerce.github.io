# Agency intake

Default mode prepares an email in the visitor's mail client. No form data goes to a server or GA4 event parameters. The public mailbox remains accessible to bots. Keep mailbox spam filtering on.

## Optional direct submission

1. Use a Cloudflare-proxied domain with the same canonical host shown in worker.mjs. Check the route and select an unused rate-limit namespace in wrangler.toml. Run node test.mjs in this folder. Tests mock external services.
2. Configure a Turnstile widget restricted to acceleratorcommerce.com, verify a Resend sender domain and restrict the sending key. Set TURNSTILE_SECRET, RESEND_API_KEY and FROM (verified sender address) using Wrangler secrets in the Worker environment only. Never commit credentials.
3. Deploy the Worker from this directory. Confirm the route and test in a controlled environment before adding the public widget siteKey to assets/inquiry.js. Review the privacy notice for the actual vendors and retention settings before activation.
4. Verify rejected tokens, delivery to help@acceleratorcommerce.com and GA4 DebugView. Only HTTP 204 triggers generate_lead, indicating provider acceptance, not an executed contract. Limits are per IP per edge location, not a global quota. Monitor usage. Clear siteKey to revert to draft mode.

## Scheduling and payments

Set intro and paid in assets/inquiry.js to verified https://cal.com/username/event links. Configure a free 15-minute introduction and a 60-minute USD 150 event requiring Stripe payment at booking. Confirm synced availability, time zones, cancellation terms and test payment before publishing. Use Stripe's hosted flow. Do not accept card details in the inquiry form. Use provider records for actual paid bookings, not GA4 clicks.

## Private workflow

Keep client information, signed documents and billing records outside this public site and repository.

- Review each brief personally. For a fit, confirm legal entity, signer, scope, target date, hourly rate, budget cap, billing terms and any agency confidentiality requirements.
- Duplicate the approved independent contractor agreement template in SignWell. Fill in the agreed details and review before sending. For returning clients, check whether an existing agreement covers a new statement of work.
- After signature, save the executed PDF and audit record to a restricted Drive folder for that client with the date and version. Never overwrite prior signed copies.
- Confirm the start date, track time, invoice through Stripe under the agreed terms and reconcile payments. Never charge again for a prepaid consultation.
