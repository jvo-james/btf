export const DEFAULT_PRODUCTS = [
  {
    id: "signature-shirt-white",
    name: "BORNTOFLEX Signature Shirt",
    shortName: "Signature Shirt",
    description: "An everyday essential with a point of view. Made for individuality, confidence and the courage to take your own path.",
    category: "shirts",
    colour: "White",
    priceEur: 40,
    images: ["images/shirt-white-front.jpeg", "images/shirt-white-back.jpeg"],
    available: true,
    trackInventory: false,
    stock: null,
    sizes: ["S", "M", "L", "XL", "XXL"],
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z"
  },
  {
    id: "signature-shirt-black",
    name: "BORNTOFLEX Signature Shirt",
    shortName: "Signature Shirt",
    description: "An everyday essential with a point of view. Made for individuality, confidence and the courage to take your own path.",
    category: "shirts",
    colour: "Black",
    priceEur: 40,
    images: ["images/shirt-black-front.jpeg", "images/shirt-black-back.jpeg"],
    available: true,
    trackInventory: false,
    stock: null,
    sizes: ["S", "M", "L", "XL", "XXL"],
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z"
  },
  {
    id: "statement-sweatshirt-cream",
    name: "BORNTOFLEX Statement Sweatshirt",
    shortName: "Statement Sweatshirt",
    description: "A design about the strength it takes to keep going. A reminder that your struggles are part of your story, but they are not your identity.",
    category: "sweatshirts",
    colour: "Cream",
    priceEur: 55,
    images: ["images/sweatshirt-statement-cream.webp"],
    available: false,
    trackInventory: true,
    stock: 0,
    sizes: ["S", "M", "L", "XL", "XXL"],
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z"
  },
  {
    id: "statement-sweatshirt-black",
    name: "BORNTOFLEX Statement Sweatshirt",
    shortName: "Statement Sweatshirt",
    description: "A design about the strength it takes to keep going. A reminder that your struggles are part of your story, but they are not your identity.",
    category: "sweatshirts",
    colour: "Black",
    priceEur: 55,
    images: ["images/sweatshirt-statement-black.webp"],
    available: false,
    trackInventory: true,
    stock: 0,
    sizes: ["S", "M", "L", "XL", "XXL"],
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z"
  }
];

export const normalizeProduct = (doc, id) => {
  const product = { ...(doc || {}), id: doc?.id || id };
  product.name = String(product.name || "BORNTOFLEX Product");
  product.shortName = String(product.shortName || product.name);
  product.description = String(product.description || "");
  product.category = String(product.category || "clothing");
  product.colour = String(product.colour || "");
  product.priceEur = Number(product.priceEur);
  product.images = Array.isArray(product.images) ? product.images.filter(Boolean).map(String) : [];
  product.available = product.available !== false;
  product.trackInventory = product.trackInventory === true;
  product.stock = product.trackInventory ? Math.max(0, Number(product.stock || 0)) : null;
  product.sizes = Array.isArray(product.sizes) ? product.sizes.map(String) : [];
  return product;
};

export const publicProduct = product => {
  const p = normalizeProduct(product, product.id);
  return {
    id: p.id,
    name: p.name,
    shortName: p.shortName,
    description: p.description,
    category: p.category,
    colour: p.colour,
    priceEur: p.priceEur,
    images: p.images,
    available: p.available && (!p.trackInventory || p.stock > 0),
    trackInventory: p.trackInventory,
    stock: p.trackInventory ? p.stock : null,
    sizes: p.sizes
  };
};
