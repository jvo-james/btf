import { json, methodNotAllowed, readBody, safeString } from "./_shared/http.mjs";
import { firebaseAdmin } from "./_shared/firebase.mjs";
import { markOrderPaid, serialize } from "./_shared/orders.mjs";
import { originFor } from "./_shared/http.mjs";

export const handler = async event => {
  if (event.httpMethod !== "POST") return methodNotAllowed(["POST"]);
  try {
    const { reference } = readBody(event);
    const ref = safeString(reference, 100);
    if (!ref) return json(400, { error: "Missing Paystack payment reference." });
    if (!process.env.PAYSTACK_SECRET_KEY) return json(503, { error: "Paystack is not configured." });
    const { db, admin } = firebaseAdmin();
    const txSnap = await db.collection("orders").where("paymentReference", "==", ref).limit(1).get();
    if (txSnap.empty) return json(404, { error: "We could not find an order for this payment reference." });
    const orderDoc = txSnap.docs[0];
    const order = { ...orderDoc.data(), orderNumber: orderDoc.id };
    if (order.paymentStatus !== "paid") {
      const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(ref)}`, {
        headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` }
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.status || result.data?.status !== "success") {
        const paymentStatus = result.data?.status || order.paymentStatus;
        if (["failed", "abandoned"].includes(paymentStatus)) {
          await Promise.all([
            db.collection("orders").doc(order.orderNumber).set({ paymentStatus, status:"payment_failed", updatedAt:admin.firestore.FieldValue.serverTimestamp() }, { merge:true }),
            db.collection("transactions").doc(ref).set({ paymentStatus, updatedAt:admin.firestore.FieldValue.serverTimestamp() }, { merge:true })
          ]);
        }
        return json(402, { success: false, paymentStatus, error: "Payment has not been confirmed yet. Please do not place the order again; refresh this page in a moment." });
      }
      if (Number(result.data.amount) !== Number(order.paystackAmountKobo) || result.data.currency !== "GHS" || result.data.reference !== ref) {
        return json(400, { error: "The verified payment details do not match this order. Please contact customer care." });
      }
      await markOrderPaid({ db, admin, order, reference: ref, paystackData: result.data, siteUrl: originFor(event) });
    }
    const fresh = await db.collection("orders").doc(order.orderNumber).get();
    const saved = fresh.data();
    return json(200, {
      success: true,
      orderNumber: order.orderNumber,
      customerFirstName: saved.customer?.firstName || "",
      customerEmail: saved.customer?.email || "",
      totalEur: saved.totalEur,
      currency: "EUR",
      paymentStatus: saved.paymentStatus,
      status: saved.status,
      items: (saved.items || []).map(item => ({ name: item.name, colour: item.colour, size: item.size, qty: item.qty, priceEur: item.priceEur, image: item.image }))
    });
  } catch (error) {
    console.error("verify-payment error", error);
    return json(error.statusCode || 500, { error: error.message || "Unable to verify this payment." });
  }
};
