export const headers = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff"
};

export const json = (statusCode, payload) => ({
  statusCode,
  headers,
  body: JSON.stringify(payload)
});

export const readBody = event => {
  if (!event.body) return {};
  try { return JSON.parse(event.body); }
  catch { throw new Error("The request body must be valid JSON."); }
};

export const methodNotAllowed = methods => json(405, {
  error: `Method not allowed. Use ${methods.join(" or ")}.`
});

export const safeString = (value, max = 500) => String(value ?? "").trim().slice(0, max);

export const originFor = event => {
  const site = process.env.SITE_URL || process.env.URL || process.env.DEPLOY_PRIME_URL;
  if (site) return site.replace(/\/$/, "");
  const proto = event.headers?.["x-forwarded-proto"] || "https";
  const host = event.headers?.host || "localhost";
  return `${proto}://${host}`;
};
