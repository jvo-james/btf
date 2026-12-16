import { json, methodNotAllowed, readBody, safeString, originFor } from "./_shared/http.mjs";
import { requireAdmin } from "./_shared/firebase.mjs";
import { DEFAULT_PRODUCTS } from "./_shared/catalog.mjs";
import { serialize } from "./_shared/orders.mjs";
import { sendEmail, adminEmail } from "./_shared/email.mjs";
import { orderStatusEmail, lowStockEmail } from "./_shared/email-templates.mjs";

const ORDER_STATUSES = ["payment_pending", "preparing", "ready", "dispatched", "delivered", "on_hold", "cancelled"];
const responseError = (error) => json(error.statusCode || 500, { error: error.message || "Admin request failed." });
const docRows = snapshot => snapshot.docs.map(doc => ({ id: doc.id, ...serialize(doc.data()) }));
const slugify = value => String(value || "product").normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);

async function getProducts(db) {
  const snap = await db.collection("products").get();
  const saved = new Map(snap.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() }]));
  return [
    ...DEFAULT_PRODUCTS.map(p => ({ ...p, ...(saved.get(p.id) || {}), id: p.id })),
    ...snap.docs.filter(doc => !DEFAULT_PRODUCTS.some(p => p.id === doc.id)).map(doc => ({ id: doc.id, ...doc.data() }))
  ].map(serialize);
}

async function listOrders(db) {
  const snap = await db.collection("orders").get();
  // BTF numbers are allocated from a Firestore transaction counter. Sorting by
  // that sequence keeps the displayed order chronological even when two
  // checkouts finish writing their documents in the opposite order.
  return docRows(snap)
    .map(order => ({ ...order, orderNumber: order.orderNumber || order.id }))
    .sort((a, b) => {
      const sequenceA = Number(String(a.orderNumber).match(/^BTF-(\d+)$/)?.[1] || 0);
      const sequenceB = Number(String(b.orderNumber).match(/^BTF-(\d+)$/)?.[1] || 0);
      return sequenceA - sequenceB || String(a.orderNumber).localeCompare(String(b.orderNumber));
    });
}

async function buildAnalytics(orders) {
  const paid = orders.filter(order => order.paymentStatus === "paid");
  const revenueEur = paid.reduce((sum, order) => sum + Number(order.totalEur || 0), 0);
  const monthly = new Map();
  const daily = new Map();
  for (const order of paid) {
    const date = new Date(order.paidAt || order.createdAt || Date.now());
    const monthKey = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    const dayKey = date.toISOString().slice(0, 10);
    monthly.set(monthKey, (monthly.get(monthKey) || 0) + Number(order.totalEur || 0));
    daily.set(dayKey, (daily.get(dayKey) || 0) + Number(order.totalEur || 0));
  }
  const last30 = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(); date.setUTCDate(date.getUTCDate() - (29 - i));
    const key = date.toISOString().slice(0, 10);
    return { date: key, revenue: Number((daily.get(key) || 0).toFixed(2)) };
  });
  const countries = {};
  for (const order of paid) {
    const country = order.customer?.countryName || order.customer?.country || "Unknown";
    countries[country] = (countries[country] || 0) + 1;
  }
  return {
    totalOrders: orders.length,
    paidOrders: paid.length,
    pendingOrders: orders.filter(order => order.paymentStatus !== "paid" && !["failed", "initialization_failed"].includes(order.paymentStatus)).length,
    revenueEur: Number(revenueEur.toFixed(2)),
    averageOrderValueEur: paid.length ? Number((revenueEur / paid.length).toFixed(2)) : 0,
    monthlyRevenue: [...monthly.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-12).map(([month, revenue]) => ({ month, revenue: Number(revenue.toFixed(2)) })),
    last30Days: last30,
    topCountries: Object.entries(countries).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([country, count]) => ({ country, count })),
    statusCounts: ORDER_STATUSES.map(status => ({ status, count: orders.filter(order => order.status === status).length }))
  };
}

export const handler = async event => {
  if (event.httpMethod !== "POST") return methodNotAllowed(["POST"]);
  try {
    const { db, admin, user } = await requireAdmin(event);
    const body = readBody(event);
    const action = safeString(body.action, 40);
    const now = admin.firestore.FieldValue.serverTimestamp();

    if (action === "overview") {
      const [orders, transactionsSnap, products, messagesSnap, subscribersSnap] = await Promise.all([
        listOrders(db), db.collection("transactions").orderBy("createdAt", "desc").get(),
        getProducts(db), db.collection("contactMessages").orderBy("createdAt", "desc").get(),
        db.collection("subscribers").orderBy("createdAt", "desc").get()
      ]);
      return json(200, {
        user, orders, transactions: docRows(transactionsSnap), products,
        messages: docRows(messagesSnap), subscribers: docRows(subscribersSnap),
        analytics: await buildAnalytics(orders)
      });
    }

    if (action === "update-order-status") {
      const orderNumber = safeString(body.orderNumber, 30);
      const status = safeString(body.status, 30);
      const trackingNumber = safeString(body.trackingNumber, 100);
      const note = safeString(body.note, 500);
      if (!ORDER_STATUSES.includes(status)) return json(400, { error: "Choose a valid order status." });
      const ref = db.collection("orders").doc(orderNumber);
      const snap = await ref.get();
      if (!snap.exists) return json(404, { error: "Order not found." });
      const order = { ...snap.data(), orderNumber };
      const entry = { status, at: admin.firestore.Timestamp.now(), note: note || `Status updated by ${user.email}.` };
      await ref.update({ status, trackingNumber, statusHistory: [...(order.statusHistory || []), entry], updatedAt: now, lastUpdatedBy: user.email });
      const updated = { ...order, status, statusHistory: [...(order.statusHistory || []), { ...entry, at: new Date().toISOString() }], ...(trackingNumber ? { trackingNumber } : {}) };
      if (order.customer?.email && order.paymentStatus === "paid") {
        const email = orderStatusEmail(updated, originFor(event));
        await sendEmail({ to: order.customer.email, ...email }).catch(error => console.error("order status email delivery issue", error));
      }
      return json(200, { success: true, order: serialize(updated) });
    }

    if (action === "bulk-update-status") {
      const orderNumbers = Array.isArray(body.orderNumbers) ? [...new Set(body.orderNumbers.map(x => safeString(x, 30)).filter(Boolean))].slice(0, 100) : [];
      const status = safeString(body.status, 30);
      if (!orderNumbers.length) return json(400, { error: "Select at least one order." });
      if (!ORDER_STATUSES.includes(status)) return json(400, { error: "Choose a valid order status." });
      const batch = db.batch();
      const found = [];
      for (const orderNumber of orderNumbers) {
        const ref = db.collection("orders").doc(orderNumber);
        const snap = await ref.get();
        if (!snap.exists) continue;
        const order = snap.data();
        const entry = { status, at: admin.firestore.Timestamp.now(), note: `Bulk status update by ${user.email}.` };
        batch.update(ref, { status, statusHistory: [...(order.statusHistory || []), entry], updatedAt: now, lastUpdatedBy: user.email });
        found.push({ ...order, orderNumber, status, statusHistory: [...(order.statusHistory || []), { ...entry, at: new Date().toISOString() }] });
      }
      await batch.commit();
      await Promise.allSettled(found.filter(o => o.customer?.email && o.paymentStatus === "paid").map(o => {
        const email = orderStatusEmail(o, originFor(event));
        return sendEmail({ to: o.customer.email, ...email });
      }));
      return json(200, { success: true, updated: found.length });
    }

    if (action === "save-product") {
      const input = body.product || {};
      const id = slugify(input.id || `${input.name || input.category}-${input.colour || ""}`);
      const name = safeString(input.name, 120);
      const priceEur = Number(input.priceEur);
      if (!name || !Number.isFinite(priceEur) || priceEur <= 0 || priceEur > 100000) return json(400, { error: "Enter a product name and a valid EUR price." });
      const trackInventory = input.trackInventory === true;
      const stock = trackInventory ? Math.max(0, Math.floor(Number(input.stock || 0))) : null;
      const available = input.available !== false && (!trackInventory || stock > 0);
      const productRef = db.collection("products").doc(id);
      const existingProduct = await productRef.get();
      const product = {
        id, archived: false, name, shortName: safeString(input.shortName || name, 120),
        description: safeString(input.description, 5000), category: safeString(input.category || "clothing", 40).toLowerCase(),
        colour: safeString(input.colour, 40), priceEur, images: Array.isArray(input.images) ? input.images.filter(x => typeof x === "string" && x.trim()).slice(0, 12) : [],
        available, trackInventory, stock,
        sizes: Array.isArray(input.sizes) ? input.sizes.map(x => safeString(x, 10)).filter(Boolean).slice(0, 20) : [],
        updatedAt: now,
        createdAt: existingProduct.exists ? (existingProduct.data().createdAt || admin.firestore.FieldValue.serverTimestamp()) : admin.firestore.FieldValue.serverTimestamp()
      };
      await productRef.set(product, { merge: true });
      if (trackInventory && stock > 0 && stock <= 5 && adminEmail()) {
        await sendEmail({ to: adminEmail(), ...lowStockEmail({ ...product, stock }, originFor(event)) }).catch(() => {});
      }
      return json(200, { success: true, product: serialize({ ...product, id }) });
    }

    if (action === "delete-product") {
      const id = safeString(body.id, 90);
      if (!id) return json(400, { error: "Missing product ID." });
      const defaults = DEFAULT_PRODUCTS.some(product => product.id === id);
      if (defaults) {
        await db.collection("products").doc(id).set({ archived: true, available: false, updatedAt: now }, { merge: true });
      } else {
        await db.collection("products").doc(id).delete();
      }
      return json(200, { success: true });
    }

    if (action === "mark-message-read") {
      const id = safeString(body.id, 120);
      await db.collection("contactMessages").doc(id).set({ read: body.read !== false, readAt: now }, { merge: true });
      return json(200, { success: true });
    }

    if (action === "delete-message") {
      const id = safeString(body.id, 120);
      await db.collection("contactMessages").doc(id).delete();
      return json(200, { success: true });
    }

    if (action === "export-orders") {
      const orders = await listOrders(db);
      return json(200, { orders });
    }

    return json(400, { error: "Unknown admin action." });
  } catch (error) {
    console.error("admin api error", error);
    return responseError(error);
  }
};
