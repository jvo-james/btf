import crypto from "node:crypto";
import { json, methodNotAllowed, readBody, safeString } from "./_shared/http.mjs";
import { firebaseAdmin } from "./_shared/firebase.mjs";
import { sendEmail } from "./_shared/email.mjs";
import { welcomeSubscriberEmail } from "./_shared/email-templates.mjs";

export const handler = async event => {
  if (event.httpMethod !== "POST") return methodNotAllowed(["POST"]);
  try {
    const body = readBody(event);
    if (safeString(body.companyWebsite, 200)) return json(200, { success: true });
    const email = safeString(body.email, 180).toLowerCase();
    const firstName = safeString(body.firstName, 80);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400, { error: "Enter a valid email address." });
    const { db, admin } = firebaseAdmin();
    const id = crypto.createHash("sha256").update(email).digest("hex");
    const ref = db.collection("subscribers").doc(id);
    const snap = await ref.get();
    if (!snap.exists) {
      const subscriber = { email, firstName, status: "subscribed", source: "website", consentAt: admin.firestore.FieldValue.serverTimestamp(), createdAt: admin.firestore.FieldValue.serverTimestamp() };
      await ref.set(subscriber);
    }
    // Retry the customer welcome email when a previous attempt was not recorded
    // as delivered, without sending it again to an already-confirmed subscriber.
    if (!snap.data()?.welcomeEmailSentAt) {
      const delivery = await sendEmail({ to: email, ...welcomeSubscriberEmail({ email, firstName }) });
      if (!delivery?.skipped) await ref.set({ welcomeEmailSentAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    }
    return json(200, { success: true });
  } catch (error) {
    console.error("subscribe error", error);
    return json(500, { error: "We could not subscribe you right now. Please try again." });
  }
};
