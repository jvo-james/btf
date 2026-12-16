import crypto from "node:crypto";
import { json, methodNotAllowed, originFor } from "./_shared/http.mjs";
import { firebaseAdmin } from "./_shared/firebase.mjs";
import { markOrderPaid } from "./_shared/orders.mjs";

export const handler = async event => {
  if (event.httpMethod !== "POST") return methodNotAllowed(["POST"]);
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return json(503, { error: "Paystack webhook is not configured." });
  const signature = event.headers?.["x-paystack-signature"] || event.headers?.["X-Paystack-Signature"] || "";
  const raw = event.isBase64Encoded
    ? Buffer.from(event.body || "", "base64").toString("utf8")
    : (event.body || "");
  const expected = crypto.createHmac("sha512", secret).update(raw).digest("hex");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return json(401, { error: "Invalid webhook signature." });
  try {
    const payload = JSON.parse(raw || "{}");
    if (!["charge.success", "charge.failed"].includes(payload.event)) return json(200, { received: true });
    const reference = String(payload.data?.reference || "");
    const { db, admin } = firebaseAdmin();
    const snap = await db.collection("orders").where("paymentReference", "==", reference).limit(1).get();
    if (snap.empty) return json(404, { error: "Order not found for this payment reference." });
    const doc = snap.docs[0];
    const order = { ...doc.data(), orderNumber: doc.id };
    if (payload.event === "charge.failed" || payload.data?.status !== "success") {
      // A delayed failure notification must never downgrade an order already
      // confirmed as paid by a success callback or a previous webhook.
      if (order.paymentStatus !== "paid") {
        await Promise.all([
          db.collection("orders").doc(doc.id).set({ paymentStatus:"failed", status:"payment_failed", updatedAt:admin.firestore.FieldValue.serverTimestamp() }, { merge:true }),
          db.collection("transactions").doc(reference).set({ paymentStatus:"failed", updatedAt:admin.firestore.FieldValue.serverTimestamp() }, { merge:true })
        ]);
      }
      return json(200, { received: true });
    }
    if (Number(payload.data.amount) !== Number(order.paystackAmountKobo) || payload.data.currency !== "GHS") return json(400, { error: "Payment amount or currency does not match the order." });
    await markOrderPaid({ db, admin, order, reference, paystackData: payload.data, siteUrl: originFor(event) });
    return json(200, { received: true });
  } catch (error) {
    console.error("paystack webhook error", error);
    return json(500, { error: "Webhook processing failed." });
  }
};
