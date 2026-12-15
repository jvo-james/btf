# BORNTOFLEX storefront

A responsive, editorial-led fashion storefront with a classic luxury retail direction.

## Files
- `index.html`, `styles.css`, `script.js`: homepage and shared site behaviour
- `shop.html`, `shop.css`, `shop.js`: clothing listing, search, sorting and filters
- `product.html`, `product.css`, `product.js`: shirt detail, colour and size selection, gallery and bag
- `checkout.html`, `checkout.css`, `checkout.js`: customer details, delivery choice, order summary and processing fee
- `images/`: supplied BORNTOFLEX photography, renamed for clarity

## Run locally
Open `index.html` in a browser or run a local server from this folder:
`python -m http.server 8000`
Then visit `http://localhost:8000`.

## Products
The two supplied shirts are configured as the first available products:
- Signature Shirt, White: GH₵350
- Signature Shirt, Black: GH₵350

The shop layout is designed to accommodate more products and categories. Add new product cards to `shop.html` and matching product data / variants as the catalogue grows.

## Checkout and Paystack
The checkout calculates a processing fee and includes a Paystack-ready checkout handoff point. A live Paystack integration requires the merchant's public key and a secure server endpoint to initialize and verify transactions. Do not put a Paystack secret key in browser JavaScript. The current checkout does not collect card details or claim that payment has been completed.

## Images
The product and campaign images supplied in the original BORNTOFLEX ZIP are included locally. One additional campaign photograph is loaded from Unsplash and requires an internet connection.
