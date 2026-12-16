import admin from "firebase-admin";

let app;

const serviceAccountFromEnv = () => {
  let serviceAccount = null;
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    } catch {
      throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON. Paste the complete, unmodified Firebase Admin service-account JSON file into the Netlify variable, without surrounding quotes.");
    }
  } else {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY;
    if (projectId || clientEmail || privateKey) {
      serviceAccount = {
        project_id: projectId,
        client_email: clientEmail,
        private_key: privateKey
      };
    }
  }

  if (!serviceAccount || typeof serviceAccount !== "object" || Array.isArray(serviceAccount)) return null;

  // Netlify environment variables can preserve escaped newlines. The Admin SDK
  // needs the actual PEM line breaks in the private key.
  if (typeof serviceAccount.private_key === "string") {
    serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");
  }

  const missing = [
    ["project_id", serviceAccount.project_id || process.env.FIREBASE_PROJECT_ID],
    ["client_email", serviceAccount.client_email],
    ["private_key", serviceAccount.private_key]
  ].filter(([, value]) => typeof value !== "string" || !value.trim()).map(([name]) => name);

  if (missing.length) {
    throw new Error(`Firebase Admin service-account credentials are incomplete. The JSON is missing: ${missing.join(", ")}. In Netlify, FIREBASE_SERVICE_ACCOUNT_JSON must contain the entire JSON key downloaded from Firebase Console → Project settings → Service accounts → Generate new private key. Do not use the web-app firebaseConfig object.`);
  }

  return {
    ...serviceAccount,
    project_id: serviceAccount.project_id || process.env.FIREBASE_PROJECT_ID
  };
};

export function firebaseAdmin({ optional = false } = {}) {
  if (app) return { admin, db: admin.firestore(), auth: admin.auth() };
  const serviceAccount = serviceAccountFromEnv();
  if (!serviceAccount) {
    if (optional) return null;
    throw new Error("Firebase Admin is not configured. Add FIREBASE_SERVICE_ACCOUNT_JSON to Netlify environment variables.");
  }
  try {
    app = admin.apps.length ? admin.app() : admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: serviceAccount.project_id || process.env.FIREBASE_PROJECT_ID
    });
  } catch (error) {
    console.error("Firebase Admin initialization failed:", error?.message || error);
    throw new Error("Firebase Admin could not initialize. Recheck FIREBASE_SERVICE_ACCOUNT_JSON in Netlify: it must be the complete service-account JSON for the same Firebase project as FIREBASE_PROJECT_ID.");
  }
  return { admin, db: admin.firestore(), auth: admin.auth() };
}

export async function requireAdmin(event) {
  const authorization = event.headers?.authorization || event.headers?.Authorization || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) throw Object.assign(new Error("Please sign in to the admin dashboard."), { statusCode: 401 });
  const services = firebaseAdmin();
  let decoded;
  try { decoded = await services.auth.verifyIdToken(token); }
  catch { throw Object.assign(new Error("Your admin session has expired. Please sign in again."), { statusCode: 401 }); }
  const allowed = (process.env.ADMIN_EMAILS || "").split(",").map(x => x.trim().toLowerCase()).filter(Boolean);
  const email = String(decoded.email || "").toLowerCase();
  if (!decoded.email_verified || !allowed.includes(email)) {
    throw Object.assign(new Error("This account is not authorised for BORNTOFLEX administration."), { statusCode: 403 });
  }
  return { ...services, user: { uid: decoded.uid, email: decoded.email, name: decoded.name || "" } };
}

export async function listCatalog(db) {
  const snapshot = await db.collection("products").get();
  const saved = new Map(snapshot.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() }]));
  const defaults = (await import("./catalog.mjs")).DEFAULT_PRODUCTS;
  return [
    ...defaults.map(p => saved.has(p.id) ? { ...p, ...saved.get(p.id), id: p.id } : p),
    ...snapshot.docs.filter(doc => !defaults.some(p => p.id === doc.id)).map(doc => ({ id: doc.id, ...doc.data() }))
  ];
}

export async function ensureDefaultProducts(db, adminSdk) {
  const refs = DEFAULT_PRODUCT_REFS;
  const batch = db.batch();
  let writes = 0;
  for (const product of refs) {
    const ref = db.collection("products").doc(product.id);
    const snap = await ref.get();
    if (!snap.exists) { batch.set(ref, product); writes += 1; }
  }
  if (writes) await batch.commit();
}

import { DEFAULT_PRODUCTS as DEFAULT_PRODUCT_REFS } from "./catalog.mjs";
