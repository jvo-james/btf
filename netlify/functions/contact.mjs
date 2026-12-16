import { json, methodNotAllowed, readBody, safeString, originFor } from "./_shared/http.mjs";
import { firebaseAdmin } from "./_shared/firebase.mjs";
import { sendEmail, adminEmail } from "./_shared/email.mjs";
import { contactCustomerEmail, contactAdminEmail } from "./_shared/email-templates.mjs";

export const handler = async event => {
  if (event.httpMethod !== "POST") return methodNotAllowed(["POST"]);
  try {
    const body = readBody(event);
    if (safeString(body.companyWebsite, 200)) return json(200, { success: true });
    const message = {
      name: safeString(body.name, 100),
      email: safeString(body.email, 180).toLowerCase(),
      subject: safeString(body.subject || "General enquiry", 140),
      message: safeString(body.message, 5000),
      read: false,
      source: "website"
    };
    if (message.name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(message.email) || message.message.length < 10) return json(400, { error: "Please complete all fields with a valid email and a message of at least 10 characters." });
    const { db, admin } = firebaseAdmin();
    const record = await db.collection("contactMessages").add({ ...message, createdAt: admin.firestore.FieldValue.serverTimestamp() });
    const site = originFor(event);
    const tasks = [sendEmail({ to: message.email, ...contactCustomerEmail(message) })];
    if (adminEmail()) tasks.push(sendEmail({ to: adminEmail(), ...contactAdminEmail(message, site), replyTo: message.email }));
    const outcomes = await Promise.allSettled(tasks);
    const failed = outcomes.find(outcome => outcome.status === "rejected");
    if (failed) console.error("contact email delivery issue", failed.reason);
    return json(200, { success: true, messageId: record.id });
  } catch (error) {
    console.error("contact error", error);
    return json(error.statusCode || 500, { error: "We could not send your message. Please try again or email hello@borntoflex.com." });
  }
};
