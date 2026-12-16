# BORNTOFLEX storefront

A responsive fashion storefront with a classic editorial direction. The site uses deep navy, white and soft neutral surfaces with Bodoni Moda display typography and Lato interface typography.

## Pages and files
- `index.html`, `styles.css`, `script.js`: homepage, shared header, mobile menu, search, EUR shopping bag drawer and JVO_WEB contact modal
- `language.js`: shared English/Dutch translations and persistent language switching across every page
- `shop.html`, `shop.css`, `shop.js`: product catalogue, category navigation, search, colour/availability filters and sorting
- `product.html`, `product.css`, `product.js`: product details, shirt colour and size selection, image carousel, quantity pricing and add-to-bag
- `checkout.html`, `checkout.css`, `checkout.js`: delivery details, order summary and processing fee
- `images/`: BORNTOFLEX photographs plus the two sweatshirt images

## Current products
- BORNTOFLEX Signature Shirt, White: €40.00
- BORNTOFLEX Signature Shirt, Black: €40.00
- BORNTOFLEX Statement Sweatshirt, Cream: Coming soon
- BORNTOFLEX Statement Sweatshirt, Black: Coming soon

The sweatshirt screenshots supplied for reference were used to write the product story. The screenshots are not included in the website images folder. Only the two sweatshirt product images are included.

## Run locally
Open `index.html` in a browser, or start a local server in this folder:
`python -m http.server 8000`
Then open `http://localhost:8000`.

## Adding future products
Add a product card to `shop.html` and assign its category, colour and product link. Keep the same `.product-card` structure so the existing catalogue filters continue to work. New product images should be placed in `images/`. For products requiring variant selection and ordering, add their variant data to `product.js`.

## Paystack
The checkout calculates the processing fee and saves an order summary locally. Live Paystack payments still require the merchant's public key and a secure server endpoint to initialize and verify transactions. Do not place a Paystack secret key in front-end code. The current checkout does not request card details or mark a payment as successful.

## External services
Google Fonts and Font Awesome are loaded from their public CDNs. They require an internet connection.
