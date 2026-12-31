# Agency intake

The public form posts to FormSubmit via AJAX. The notification recipient is help@acceleratorcommerce.com. Project details and contact email go to FormSubmit. Analytics receives only the selected client and inquiry categories for accepted leads.

After deployment, send a test inquiry from the published hiring page, confirm the FormSubmit activation email in the recipient inbox if prompted, then submit a second test and confirm delivery and reply address. Verify generate_lead in GA4 separately. API acceptance does not prove inbox delivery.

The hidden _honey field and disabled submit button are lightweight checks. No custom CAPTCHA is required. If delivery fails, visitors can copy their details and email manually. The legacy Cloudflare Worker and its tests are inactive and independent of this form.

## Scheduling and payments

Set intro and paid in assets/inquiry.js to verified https://cal.com/username/event links. Configure a free 15-minute introduction and a 60-minute USD 150 event requiring Stripe payment at booking. Confirm synced availability, time zones, cancellation terms and test payment before publishing. Use Stripe's hosted flow. Do not accept card details in the inquiry form. Use provider records for actual paid bookings, not GA4 clicks.

## Private workflow

Keep client information, signed documents and billing records outside this public site and repository.

- Review each brief personally. For a fit, confirm legal entity, signer, scope, target date, hourly rate, budget cap, billing terms and any agency confidentiality requirements.
- Duplicate the approved independent contractor agreement template in SignWell. Fill in the agreed details and review before sending. For returning clients, check whether an existing agreement covers a new statement of work.
- After signature, save the executed PDF and audit record to a restricted Drive folder for that client with the date and version. Never overwrite prior signed copies.
- Confirm the start date, track time, invoice through Stripe under the agreed terms and reconcile payments. Never charge again for a prepaid consultation.
