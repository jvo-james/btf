# BORNTOFLEX storefront + commerce backend

This repository is a static HTML/CSS/JavaScript storefront with a Netlify Functions backend. Customer-facing product prices are stored and displayed in EUR. Because this Paystack integration is for a Ghanaian merchant account, the backend converts each EUR order total to GHS for the Paystack transaction; the customer's card issuer handles any conversion from GHS to the card's billing currency. The merchant receives settlement according to the Ghana Paystack account's settlement rules.

## Storefront pages

- `index.html`: homepage, wardrobe links, newsletter signup and shared shopping bag.
- `shop.html`: live catalogue loaded from `/.netlify/functions/catalog`; `?category=sweatshirts` shows the cream and black sweatshirts together.
- `product.html`: product gallery, sizes, colour variants, quantity total and availability controls.
- `checkout.html`: delivery details and server-created Paystack checkout.
- `confirmation.html`: verifies the Paystack reference with the backend before showing success.
- `contact.html`: customer contact form; messages are saved for the admin and email receipts are sent.
- `track.html`: customer order tracking. A customer must provide the BTF order number and the checkout email address.
- `admin.html` (also `/admin`): Firebase email/password sign-in and the protected management dashboard.

## Admin dashboard

The dashboard includes sales overview and analytics, the full order list, searchable chronological BTF order numbers, customer country, bulk status updates, a full order-detail drawer, Paystack transactions, product and inventory management, Cloudinary image upload, website contact messages and newsletter subscribers. Admin order status changes are added to the order history and trigger a customer email when the order has been paid.

Order numbers are allocated sequentially by a Firestore transaction using `metadata/order-sequence`, for example `BTF-0000001`, `BTF-0000002`, and so on. New orders and transactions are saved in Firestore. The order number sequence begins at 1 in a new database.

## Backend and data security

Netlify Functions are in `netlify/functions/`:

- `create-payment`: validates the live Firestore catalogue and creates a Paystack transaction using the server-side secret.
- `verify-payment`: verifies the Paystack reference and amount directly with Paystack.
- `paystack-webhook`: verifies Paystack's SHA-512 signature and processes payment events idempotently.
- `admin-api`: verifies Firebase ID tokens and the `ADMIN_EMAILS` allowlist before returning customer/order data or allowing admin changes.
- `cloudinary-signature`: generates a signed Cloudinary upload signature for authenticated admins.
- `contact`, `subscribe`, `track-order` and `catalog`: customer-facing endpoints with server-side Firestore access.

Firestore client rules deliberately deny direct browser reads and writes. The storefront and admin dashboard access data through Netlify Functions; the Firebase Admin service-account credential must never be put in browser JavaScript or committed to the repository.

## Netlify environment variables

Add the following values in **Netlify → Site configuration → Environment variables**, then redeploy the site.

### Firebase

| Variable | Value |
|---|---|
| `FIREBASE_API_KEY` | Firebase web-app API key (public web config) |
| `FIREBASE_AUTH_DOMAIN` | Firebase Auth domain, usually `your-project.firebaseapp.com` |
| `FIREBASE_PROJECT_ID` | Firebase project ID |
| `FIREBASE_APP_ID` | Firebase web-app ID |
| `FIREBASE_STORAGE_BUCKET` | Firebase storage bucket (optional for this integration) |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Full Firebase Admin service-account JSON, stored as a private Netlify variable |
| `ADMIN_EMAILS` | Comma-separated list of verified Firebase Auth email addresses allowed to access the admin dashboard |

One-time Firebase setup:

1. Create a Firebase project and register a Web App; copy its web configuration into the first five variables above.
2. Enable **Authentication → Sign-in method → Email/Password**.
3. Create the administrator account in Firebase Authentication, send/complete its email verification, and include that exact email in `ADMIN_EMAILS`.
4. Create the Firestore database.
5. Create a service account in Firebase/Google Cloud, copy its full JSON key into `FIREBASE_SERVICE_ACCOUNT_JSON`, and keep it private. Do not put it in the website files.
6. Deploy `firestore.rules` to that Firebase project. These rules block direct browser access because all data access is performed by the authenticated Netlify Functions.

### Paystack (Ghana merchant account)

| Variable | Value |
|---|---|
| `PAYSTACK_SECRET_KEY` | Paystack **secret** key for the live or test environment; server-side only |
| `EUR_GHS_RATE` | Current EUR-to-GHS conversion rate used to calculate the GHS charge |
| `PAYSTACK_CALLBACK_URL` | Optional absolute URL; otherwise the site callback is `/confirmation.html` |
| `SITE_URL` | Canonical site URL, e.g. `https://your-domain.com` |

`PAYSTACK_PUBLIC_KEY` is included in `.env.example` for reference, but the redirect/initialize flow in this patch does not require it. The `PAYSTACK_SECRET_KEY` must only exist as a Netlify environment variable.

Set the Paystack webhook URL in the Paystack Dashboard to:

`https://YOUR-DOMAIN/.netlify/functions/paystack-webhook`

Select the applicable charge-success and charge-failed events. Use the URL of the deployed production site, not a local development URL. The webhook handler verifies the `x-paystack-signature` header before processing events.

**Important currency behaviour:** the storefront/order total remains EUR, but this Ghana Paystack integration sends a GHS amount to Paystack. `EUR_GHS_RATE` is an operator-maintained rate; it is not automatically refreshed. Update it whenever you need a new rate. Paystack/bank conversion means the final amount shown on a European customer's card statement can differ slightly from the EUR store total because the customer's issuer controls its exchange rate and any issuer fees. This implementation does not guarantee an exact EUR card charge.

### Cloudinary

| Variable | Value |
|---|---|
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret; server-side only |

Product images are uploaded from the admin dashboard using a short-lived signed upload. The API secret never reaches the browser. Removing a picture from a product removes its URL from the storefront product record; it does not delete the underlying asset from Cloudinary.

### Resend

| Variable | Value |
|---|---|
| `RESEND_API_KEY` | Resend API key; server-side only |
| `RESEND_FROM_EMAIL` | Verified sender, e.g. `BORNTOFLEX <orders@your-domain.com>` |
| `ADMIN_NOTIFICATION_EMAIL` | Email address for new orders, contact messages and low-stock alerts |

Verify your sending domain in Resend before relying on live messages. Email templates are in `netlify/functions/_shared/email-templates.mjs`: customer and admin order confirmations, customer order-status updates, customer and admin contact receipts, customer newsletter welcome emails and admin low-stock alerts. Newsletter signup notifications are intentionally sent only to the subscriber. If email delivery fails, the underlying order/message/subscription remains saved in Firestore; a failed welcome-email attempt can be retried on a later signup request.

### Optional

- `SITE_URL`: canonical HTTPS website URL, used in callback links and email buttons. It is strongly recommended in production.
- `ADMIN_NOTIFICATION_EMAIL`: admin notification inbox. If omitted, the first address in `ADMIN_EMAILS` is used for admin notices where applicable.

See `.env.example` for a blank template of all variables.

## Deploying and testing

The Netlify Functions require **Node.js 22 or newer** for the Firebase Admin SDK used here. The included `.nvmrc` selects Node.js 24 for the build/runtime environment.

1. Apply the changed and new files from the patch ZIP over the existing repository.
2. Push the repository to the Git provider connected to Netlify, or deploy the updated folder with Netlify CLI.
3. Netlify detects `netlify.toml` and bundles the functions. `package.json` installs the `firebase-admin` dependency.
4. Add all production environment variables above and redeploy.
5. Confirm the public catalogue loads, place a Paystack test-mode order, verify the confirmation page and order-tracking lookup, then test the admin order drawer/status emails and a Cloudinary image upload.
6. Before going live, switch to the Paystack live secret key and set the production webhook URL.

For local development, use Netlify Dev so the `/.netlify/functions/*` endpoints are available; opening HTML files directly with `file://` will not run the backend functions. Install the Netlify CLI in your development environment, run `npm install`, then run `netlify dev` from this folder.

## Starter catalogue

The starter products in `netlify/functions/_shared/catalog.mjs` are:

- BORNTOFLEX Signature Shirt — white: €40.00
- BORNTOFLEX Signature Shirt — black: €40.00
- BORNTOFLEX Statement Sweatshirt — cream: €55.00, unavailable until stock/availability is enabled in admin
- BORNTOFLEX Statement Sweatshirt — black: €55.00, unavailable until stock/availability is enabled in admin

Product prices are authoritative on the server. Changing a price in the browser or local cart cannot change the amount sent to Paystack.
