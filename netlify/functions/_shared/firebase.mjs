import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, Timestamp, getFirestore } from "firebase-admin/firestore";

const serviceAccountFromEnv = () => {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  let serviceAccount = null;

  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      // Also tolerate a JSON string that was accidentally JSON-encoded twice.
      serviceAccount = typeof parsed === "string" ? JSON.parse(parsed) : parsed;
    } catch {
      throw new Error(
        "FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON. Paste the complete, unmodified Firebase Admin service-account JSON file into Netlify, without surrounding quotes."
      );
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

  if (!serviceAccount || typeof serviceAccount !== "object" || Array.isArray(serviceAccount)) {
    return null;
  }

  // Netlify may preserve escaped newlines when the JSON is pasted as an env var.
  if (typeof serviceAccount.private_key === "string") {
    serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");
  }

  const projectId = serviceAccount.project_id || process.env.FIREBASE_PROJECT_ID;
  const missing = [
    ["project_id", projectId],
    ["client_email", serviceAccount.client_email],
    ["private_key", serviceAccount.private_key]
  ].filter(([, value]) => typeof value !== "string" || !value.trim()).map(([name]) => name);

  if (missing.length) {
    throw new Error(
      `Firebase Admin service-account credentials are incomplete. Missing: ${missing.join(", ")}. FIREBASE_SERVICE_ACCOUNT_JSON must contain the entire JSON key downloaded from Firebase Console → Project settings → Service accounts → Generate new private key.`
    );
  }

  const configuredProjectId = process.env.FIREBASE_PROJECT_ID;
  if (configuredProjectId && projectId !== configuredProjectId) {
    throw new Error(
      `Firebase project mismatch: FIREBASE_PROJECT_ID is "${configuredProjectId}", but the service account belongs to "${projectId}". Use credentials from the same Firebase project.`
    );
  }

  return { ...serviceAccount, project_id: projectId };
};

// Compatibility facade: existing function handlers use admin.firestore.FieldValue
// and admin.firestore.Timestamp. Keep that interface while using the modular SDK.
const adminCompat = Object.freeze({
  firestore: Object.freeze({ FieldValue, Timestamp })
});

export function firebaseAdmin({ optional = false } = {}) {
  const serviceAccount = serviceAccountFromEnv();
  if (!serviceAccount) {
    if (optional) return null;
    throw new Error(
      "Firebase Admin is not configured. Add FIREBASE_SERVICE_ACCOUNT_JSON to Netlify environment variables."
    );
  }

  try {
    const existingDefaultApp = getApps().find(firebaseApp => firebaseApp.name === "[DEFAULT]");
    const app = existingDefaultApp || initializeApp({
      credential: cert(serviceAccount),
      projectId: serviceAccount.project_id || process.env.FIREBASE_PROJECT_ID
    });

    return {
      admin: adminCompat,
      db: getFirestore(app),
      auth: getAuth(app)
    };
  } catch (error) {
    // Log the underlying SDK error for Netlify diagnostics, without logging secrets.
    console.error("Firebase Admin initialization failed:", {
      name: error?.name || "Error",
      code: error?.code || null,
      message: error?.message || String(error),
      cause: error?.cause?.message || null
    });
    throw new Error(
      `Firebase Admin could not initialize: ${error?.message || "unknown SDK error"}. Check the service-account credentials and ensure they belong to FIREBASE_PROJECT_ID.`
    );
  }
}

export async function requireAdmin(event) {
  const authorization = event.headers?.authorization || event.headers?.Authorization || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) {
    throw Object.assign(new Error("Please sign in to the admin dashboard."), { statusCode: 401 });
  }

  const services = firebaseAdmin();
  let decoded;
  try {
    decoded = await services.auth.verifyIdToken(token);
  } catch {
    throw Object.assign(new Error("Your admin session has expired. Please sign in again."), { statusCode: 401 });
  }

  const allowed = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map(value => value.trim().toLowerCase())
    .filter(Boolean);
  const email = String(decoded.email || "").toLowerCase();

  if (!decoded.email_verified) {
    throw Object.assign(
      new Error("Your administrator email address is not verified. Sign in on the admin page, request a verification email, and verify it before continuing."),
      { statusCode: 403 }
    );
  }
  if (!allowed.includes(email)) {
    throw Object.assign(
      new Error("Your email is verified, but it is not listed in the ADMIN_EMAILS Netlify environment variable. Add this exact email address, separated by commas if there are multiple administrators, then redeploy."),
      { statusCode: 403 }
    );
  }

  return {
    ...services,
    user: { uid: decoded.uid, email: decoded.email, name: decoded.name || "" }
  };
}

export async function listCatalog(db) {
  const snapshot = await db.collection("products").get();
  const saved = new Map(snapshot.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() }]));
  const defaults = (await import("./catalog.mjs")).DEFAULT_PRODUCTS;
  return [
    ...defaults.map(product => saved.has(product.id)
      ? { ...product, ...saved.get(product.id), id: product.id }
      : product),
    ...snapshot.docs
      .filter(doc => !defaults.some(product => product.id === doc.id))
      .map(doc => ({ id: doc.id, ...doc.data() }))
  ];
}

export async function ensureDefaultProducts(db, adminSdk) {
  const refs = DEFAULT_PRODUCT_REFS;
  const batch = db.batch();
  let writes = 0;
  for (const product of refs) {
    const ref = db.collection("products").doc(product.id);
    const snapshot = await ref.get();
    if (!snapshot.exists) {
      batch.set(ref, product);
      writes += 1;
    }
  }
  if (writes) await batch.commit();
}

import { DEFAULT_PRODUCTS as DEFAULT_PRODUCT_REFS } from "./catalog.mjs";
