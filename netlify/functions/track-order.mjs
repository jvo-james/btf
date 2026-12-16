import { json, methodNotAllowed, readBody, safeString } from "./_shared/http.mjs";
import { firebaseAdmin } from "./_shared/firebase.mjs";
import { serialize } from "./_shared/orders.mjs";

export const handler = async event => {
  if (event.httpMethod !== "POST") return methodNotAllowed(["POST"]);
  try {
    const body = readBody(event);
    const orderNumber = safeString(body.orderNumber, 30).toUpperCase();
    const email = safeString(body.email, 180).toLowerCase();
    if (!/^BTF-\d{7}$/.test(orderNumber) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400, { error: "Enter your order number and the email address used at checkout." });
    const { db } = firebaseAdmin();
    const snap = await db.collection("orders").doc(orderNumber).get();
    if (!snap.exists || String(snap.data().customer?.email || "").toLowerCase() !== email) return json(404, { error: "We could not find an order matching those details. Check your order number and email." });
    const order = { ...snap.data(), orderNumber };
    return json(200, {
      success: true,
      order: {
        orderNumber,
        status: order.status,
        paymentStatus: order.paymentStatus,
        createdAt: serialize(order.createdAt),
        updatedAt: serialize(order.updatedAt),
        trackingNumber: order.trackingNumber || "",
        countryName: order.customer?.countryName || order.customer?.country || "",
        customerFirstName: order.customer?.firstName || "",
        totalEur: order.totalEur,
        items: (order.items || []).map(item => ({ name: item.name, colour: item.colour, size: item.size, qty: item.qty, image: item.image })),
        statusHistory: serialize(order.statusHistory || [])
      }
    });
  } catch (error) {
    console.error("track-order error", error);
    return json(error.statusCode || 500, { error: "Order tracking is temporarily unavailable. Please try again." });
  }
};
