import { json, methodNotAllowed } from "./_shared/http.mjs";
import { DEFAULT_PRODUCTS, publicProduct } from "./_shared/catalog.mjs";
import { firebaseAdmin } from "./_shared/firebase.mjs";

export const handler = async event => {
  if (event.httpMethod !== "GET") return methodNotAllowed(["GET"]);
  try {
    const services = firebaseAdmin({ optional: true });
    if (!services) return json(200, { products: DEFAULT_PRODUCTS.map(publicProduct) });
    const snapshot = await services.db.collection("products").get();
    const saved = new Map(snapshot.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() }]));
    const products = [
      ...DEFAULT_PRODUCTS.map(p => {
        const savedProduct = saved.get(p.id);
        if (savedProduct?.archived) return null;
        return publicProduct(savedProduct ? { ...p, ...savedProduct, id: p.id } : p);
      }),
      ...snapshot.docs
        .filter(doc => !DEFAULT_PRODUCTS.some(p => p.id === doc.id))
        .filter(doc => !doc.data().archived)
        .map(doc => publicProduct({ id: doc.id, ...doc.data() }))
    ].filter(Boolean);
    return json(200, { products });
  } catch (error) {
    console.error("catalog error", error);
    return json(200, { products: DEFAULT_PRODUCTS.map(publicProduct), warning: "Using the starter catalogue until Firebase is configured." });
  }
};
