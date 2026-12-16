import { json, methodNotAllowed } from "./_shared/http.mjs";

export const handler = async event => {
  if (event.httpMethod !== "GET") return methodNotAllowed(["GET"]);
  const firebase = {
    apiKey: process.env.FIREBASE_API_KEY || "",
    authDomain: process.env.FIREBASE_AUTH_DOMAIN || "",
    projectId: process.env.FIREBASE_PROJECT_ID || "",
    appId: process.env.FIREBASE_APP_ID || "",
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || ""
  };
  return json(200, {
    firebaseReady: Boolean(firebase.apiKey && firebase.authDomain && firebase.projectId && firebase.appId),
    firebase,
    cloudinary: { cloudName: process.env.CLOUDINARY_CLOUD_NAME || "" },
    siteUrl: process.env.SITE_URL || process.env.URL || ""
  });
};
