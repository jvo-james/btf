import { sendEmail, adminEmail } from "./email.mjs";
import { orderCustomerEmail, orderAdminEmail } from "./email-templates.mjs";

export async function markOrderPaid({ db, admin, order, reference, paystackData, siteUrl }) {
  const orderRef = db.collection("orders").doc(order.orderNumber);
  const transactionRef = db.collection("transactions").doc(reference);
  let finalOrder;
  let newlyPaid = false;

  await db.runTransaction(async tx => {
    const [freshOrderSnap, freshTransactionSnap] = await Promise.all([tx.get(orderRef), tx.get(transactionRef)]);
    if (!freshOrderSnap.exists) throw new Error("The order attached to this Paystack payment could not be found.");
    const current = freshOrderSnap.data();
    if (current.paymentStatus === "paid") {
      finalOrder = { ...current, orderNumber: order.orderNumber };
      return;
    }
    const now = admin.firestore.Timestamp.now();
    const inventoryQuantities = new Map();
    for (const item of (current.items || []).filter(entry => entry.trackInventory)) {
      inventoryQuantities.set(item.productId, (inventoryQuantities.get(item.productId) || 0) + Number(item.qty || 0));
    }
    const inventoryRefs = [...inventoryQuantities.entries()].map(([productId, qty]) => ({
      productId, qty, ref: db.collection("products").doc(productId)
    }));
    const inventorySnaps = await Promise.all(inventoryRefs.map(entry => tx.get(entry.ref)));
    finalOrder = {
      ...current,
      paymentStatus: "paid",
      status: current.status === "payment_pending" ? "preparing" : current.status,
      paidAt: now,
      updatedAt: now,
      paymentReference: reference,
      paymentChannel: paystackData?.channel || "card",
      paymentGateway: "Paystack",
      paystackTransactionId: paystackData?.id || null,
      statusHistory: [...(current.statusHistory || []), { status: current.status === "payment_pending" ? "preparing" : current.status, at: now, note: "Payment confirmed by Paystack." }]
    };
    tx.set(orderRef, finalOrder, { merge: true });
    tx.set(transactionRef, {
      reference,
      orderNumber: order.orderNumber,
      customerName: `${current.customer?.firstName || ""} ${current.customer?.lastName || ""}`.trim(),
      customerEmail: current.customer?.email || "",
      country: current.customer?.countryName || current.customer?.country || "",
      countryCode: current.customer?.country || "",
      amountEur: current.totalEur,
      amountGhs: Number(paystackData?.amount || current.amountGhs * 100) / 100,
      currency: "GHS",
      paymentStatus: "success",
      channel: paystackData?.channel || "card",
      gateway: "Paystack",
      createdAt: now,
      paidAt: now,
      ...(freshTransactionSnap.exists ? {} : { firstRecordedAt: now })
    }, { merge: true });

    inventoryRefs.forEach((entry, index) => {
      const productSnap = inventorySnaps[index];
      if (!productSnap?.exists) return;
      const product = productSnap.data();
      if (!product.trackInventory) return;
      tx.update(entry.ref, {
        stock: Math.max(0, Number(product.stock || 0) - Number(entry.qty || 0)),
        updatedAt: now
      });
    });
    newlyPaid = true;
  });

  if (newlyPaid && finalOrder) {
    const lowStockProducts = [];
    for (const item of (finalOrder.items || []).filter(entry => entry.trackInventory)) {
      const productSnap = await db.collection("products").doc(item.productId).get();
      if (productSnap.exists) {
        const product = productSnap.data();
        if (product.trackInventory && Number(product.stock || 0) <= 5) lowStockProducts.push({ ...product, stock: Number(product.stock || 0) });
      }
    }
    const site = siteUrl || process.env.SITE_URL || process.env.URL || process.env.DEPLOY_PRIME_URL || "";
    const customerTemplate = orderCustomerEmail(finalOrder, site);
    const adminTemplate = orderAdminEmail(finalOrder, site);
    const tasks = [];
    if (finalOrder.customer?.email) tasks.push(sendEmail({ to: finalOrder.customer.email, ...customerTemplate }));
    if (adminEmail()) tasks.push(sendEmail({ to: adminEmail(), ...adminTemplate }));
    await Promise.allSettled(tasks);
    const lowStockRecipient = adminEmail();
    if (lowStockProducts.length && lowStockRecipient) {
      const { sendEmail: sendLowStock } = await import("./email.mjs");
      const { lowStockEmail } = await import("./email-templates.mjs");
      await Promise.allSettled(lowStockProducts.map(product => sendLowStock({ to: lowStockRecipient, ...lowStockEmail(product, site) })));
    }
  }
  return finalOrder;
}

export function serialize(value) {
  if (value == null) return value;
  if (Array.isArray(value)) return value.map(serialize);
  if (typeof value.toDate === "function") return value.toDate().toISOString();
  if (typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, serialize(v)]));
  return value;
}

export function errorStatus(error) {
  return Number(error?.statusCode) || 500;
}
