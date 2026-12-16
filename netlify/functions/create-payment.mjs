import { json, methodNotAllowed, readBody, safeString, originFor } from "./_shared/http.mjs";
import { firebaseAdmin } from "./_shared/firebase.mjs";
import { DEFAULT_PRODUCTS } from "./_shared/catalog.mjs";

const fail = (status, message) => json(status, { error: message });
const normalizeProductId = item => {
  if (item.productId) return String(item.productId);
  const colour = String(item.colour || "white").toLowerCase();
  const sweatshirt = /sweatshirt/i.test(String(item.name || ""));
  return sweatshirt ? `statement-sweatshirt-${colour}` : `signature-shirt-${colour}`;
};

export const handler = async event => {
  if (event.httpMethod !== "POST") return methodNotAllowed(["POST"]);
  if (!process.env.PAYSTACK_SECRET_KEY) return fail(503, "Paystack is not configured yet. Add PAYSTACK_SECRET_KEY in Netlify.");
  if (!process.env.FIREBASE_SERVICE_ACCOUNT_JSON && !process.env.FIREBASE_CLIENT_EMAIL) return fail(503, "Order storage is not configured yet. Add the Firebase Admin service account to Netlify.");
  const rate = Number(process.env.EUR_GHS_RATE);
  if (!Number.isFinite(rate) || rate <= 0) return fail(503, "Set EUR_GHS_RATE in Netlify to the current EUR-to-GHS conversion rate before taking payments.");

  try {
    const body = readBody(event);
    const customer = body.customer || {};
    const itemsInput = Array.isArray(body.items) ? body.items : [];
    if (!safeString(customer.email, 180).match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) return fail(400, "Please provide a valid email address.");
    if (!safeString(customer.firstName, 80) || !safeString(customer.lastName, 80) || !safeString(customer.country, 4)) return fail(400, "Please complete your name and delivery country.");
    if (!itemsInput.length || itemsInput.length > 30) return fail(400, "Your bag is empty or contains too many items.");

    const { db, admin } = firebaseAdmin();
    const productSnapshot = await db.collection("products").get();
    const products = new Map(DEFAULT_PRODUCTS.map(p => [p.id, p]));
    productSnapshot.docs.forEach(doc => products.set(doc.id, { ...products.get(doc.id), ...doc.data(), id: doc.id }));

    const normalizedItems = itemsInput.map(item => {
      const id = normalizeProductId(item);
      const product = products.get(id);
      const qty = Math.floor(Number(item.qty || 1));
      const size = safeString(item.size, 10);
      if (!product) throw Object.assign(new Error("One of the products in your bag is no longer available."), { statusCode: 400 });
      if (product.available === false || (product.trackInventory && Number(product.stock || 0) <= 0)) throw Object.assign(new Error(`${product.shortName || product.name} (${product.colour}) is currently unavailable.`), { statusCode: 409 });
      if (!Number.isInteger(qty) || qty < 1 || qty > 20) throw Object.assign(new Error("Please check the quantity for each product."), { statusCode: 400 });
      if (product.trackInventory && Number(product.stock) < qty) throw Object.assign(new Error(`Only ${Number(product.stock)} item(s) of ${product.name} (${product.colour}) are currently in stock.`), { statusCode: 409 });
      if (product.sizes?.length && !product.sizes.includes(size)) throw Object.assign(new Error(`Please choose a valid size for ${product.name}.`), { statusCode: 400 });
      const priceEur = Number(product.priceEur);
      if (!Number.isFinite(priceEur) || priceEur <= 0) throw Object.assign(new Error(`${product.name} does not have a valid price.`), { statusCode: 400 });
      return {
        productId: id,
        name: safeString(product.name, 120),
        colour: safeString(product.colour, 40),
        size,
        qty,
        priceEur,
        image: product.images?.[0] || "",
        images: product.images || [],
        trackInventory: product.trackInventory === true
      };
    });

    const subtotalEur = normalizedItems.reduce((sum, item) => sum + item.priceEur * item.qty, 0);
    const processingFeeEur = Math.round(subtotalEur * 0.0295 * 100) / 100;
    const totalEur = Math.round((subtotalEur + processingFeeEur) * 100) / 100;
    const amountGhs = Math.round(totalEur * rate * 100) / 100;
    const amountKobo = Math.round(amountGhs * 100);
    if (!Number.isSafeInteger(amountKobo) || amountKobo < 100) return fail(400, "The payable amount is invalid. Please contact customer care.");

    const sequenceRef = db.collection("metadata").doc("order-sequence");
    const orderNumber = await db.runTransaction(async tx => {
      const snap = await tx.get(sequenceRef);
      const next = Number(snap.exists ? snap.data().value || 0 : 0) + 1;
      tx.set(sequenceRef, { value: next, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
      return `BTF-${String(next).padStart(7, "0")}`;
    });
    const reference = `BTF${Date.now()}${Math.random().toString(36).slice(2, 9).toUpperCase()}`;
    const now = admin.firestore.Timestamp.now();
    const order = {
      orderNumber,
      paymentReference: reference,
      paymentStatus: "pending",
      status: "payment_pending",
      statusHistory: [{ status: "payment_pending", at: now, note: "Awaiting Paystack payment." }],
      customer: {
        email: safeString(customer.email, 180).toLowerCase(),
        phone: safeString(customer.phone, 50),
        phoneE164: safeString(customer.phoneE164, 50),
        firstName: safeString(customer.firstName, 80),
        lastName: safeString(customer.lastName, 80),
        country: safeString(customer.country, 4).toUpperCase(),
        countryName: safeString(customer.countryName, 100),
        address: safeString(customer.address, 180),
        address2: safeString(customer.address2, 180),
        houseNumber: safeString(customer.houseNumber, 30),
        city: safeString(customer.city, 100),
        region: safeString(customer.region, 100),
        postalCode: safeString(customer.postalCode, 40),
        note: safeString(customer.note, 1200)
      },
      items: normalizedItems,
      currency: "EUR",
      subtotalEur,
      processingFeeEur,
      totalEur,
      exchangeRateEurToGhs: rate,
      amountGhs,
      paystackAmountKobo: amountKobo,
      createdAt: now,
      updatedAt: now,
      source: "website"
    };
    await db.collection("orders").doc(orderNumber).set(order);
    await db.collection("transactions").doc(reference).set({
      reference, orderNumber,
      customerName: `${order.customer.firstName} ${order.customer.lastName}`.trim(),
      customerEmail: order.customer.email,
      country: order.customer.countryName || order.customer.country,
      countryCode: order.customer.country,
      amountEur: totalEur,
      amountGhs,
      currency: "GHS",
      paymentStatus: "pending",
      channel: "Paystack",
      gateway: "Paystack",
      createdAt: now
    });

    const callbackUrl = process.env.PAYSTACK_CALLBACK_URL || `${originFor(event)}/confirmation.html`;
    const paystackResponse = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: order.customer.email,
        amount: amountKobo,
        currency: "GHS",
        reference,
        callback_url: callbackUrl,
        metadata: {
          order_number: orderNumber,
          customer_name: `${order.customer.firstName} ${order.customer.lastName}`,
          delivery_country: order.customer.country,
          original_currency: "EUR",
          original_amount: totalEur,
          custom_fields: [{ display_name: "Order number", variable_name: "order_number", value: orderNumber }]
        }
      })
    });
    const result = await paystackResponse.json().catch(() => ({}));
    if (!paystackResponse.ok || !result.status || !result.data?.authorization_url) {
      await db.collection("orders").doc(orderNumber).set({ paymentStatus: "initialization_failed", updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
      await db.collection("transactions").doc(reference).set({ paymentStatus: "initialization_failed", updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
      return fail(502, result.message || "Paystack could not start this payment. Please try again.");
    }
    await db.collection("orders").doc(orderNumber).set({ paystackAccessCode: result.data.access_code }, { merge: true });
    return json(200, { authorizationUrl: result.data.authorization_url, reference, orderNumber, amountEur: totalEur, amountGhs });
  } catch (error) {
    console.error("create-payment error", error);
    return fail(error.statusCode || 500, error.message || "We could not start your payment. Please try again.");
  }
};
