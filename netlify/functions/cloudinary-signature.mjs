import crypto from "node:crypto";
import { json, methodNotAllowed } from "./_shared/http.mjs";
import { requireAdmin } from "./_shared/firebase.mjs";

export const handler = async event => {
  if (event.httpMethod !== "POST") return methodNotAllowed(["POST"]);
  try {
    await requireAdmin(event);
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) return json(503, { error: "Cloudinary is not configured. Add its three credentials to Netlify." });
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "borntoflex/products";
    const toSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash("sha1").update(toSign).digest("hex");
    return json(200, { cloudName, apiKey, timestamp, folder, signature });
  } catch (error) {
    return json(error.statusCode || 500, { error: error.message || "Could not sign Cloudinary upload." });
  }
};
