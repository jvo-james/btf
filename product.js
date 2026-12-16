(() => {
  const params = new URLSearchParams(location.search);
  const legacyProduct = params.get("product") || "";
  const productIdParam = params.get("id");
  let isSweatshirt = legacyProduct.startsWith("sweatshirt-") || (productIdParam || "").startsWith("statement-sweatshirt-");
  let colour = isSweatshirt ? (legacyProduct.endsWith("black") || productIdParam?.endsWith("black") ? "black" : "cream") : (params.get("variant") === "black" || productIdParam?.endsWith("black") ? "black" : "white");
  let quantity = 1;
  let selectedSize = "";
  let activeImage = 0;
  let currentProduct = null;
  const $ = selector => document.querySelector(selector);
  const t = key => window.BTFI18n?.t(key) || key;
  const money = value => window.BTF?.money ? window.BTF.money(value) : `€${Number(value || 0).toFixed(2)}`;
  const mainImage = $("#mainProductImage");
  const thumbs = $("#galleryThumbnails");
  const imageFallback = colourValue => isSweatshirt ? `images/sweatshirt-statement-${colourValue}.webp` : `images/shirt-${colourValue}-front.jpeg`;
  const defaultProduct = () => {
    const id = isSweatshirt ? `statement-sweatshirt-${colour}` : `signature-shirt-${colour}`;
    return {
      id, name: isSweatshirt ? "BORNTOFLEX Statement Sweatshirt" : "BORNTOFLEX Signature Shirt",
      shortName: isSweatshirt ? "Statement Sweatshirt" : "Signature Shirt",
      description: isSweatshirt ? "A design about the strength it takes to keep going." : "An everyday essential with a point of view.",
      colour: colour[0].toUpperCase() + colour.slice(1), priceEur: isSweatshirt ? 55 : 40,
      images: [imageFallback(colour), ...(!isSweatshirt ? [`images/shirt-${colour}-back.jpeg`] : [])],
      available: !isSweatshirt, stock: isSweatshirt ? 0 : null, trackInventory: isSweatshirt,
      sizes: ["S", "M", "L", "XL", "XXL"]
    };
  };
  const productUrl = () => {
    if (currentProduct && !currentProduct.id.startsWith("signature-shirt-") && !currentProduct.id.startsWith("statement-sweatshirt-")) return `product.html?id=${encodeURIComponent(currentProduct.id)}`;
    return isSweatshirt ? `product.html?product=sweatshirt-${colour}` : `product.html?variant=${colour}`;
  };

  function galleryImages() {
    const list = Array.isArray(currentProduct?.images) ? currentProduct.images.filter(Boolean) : [];
    if (list.length) return list;
    return [imageFallback(colour)];
  }

  function drawGallery() {
    const images = galleryImages();
    activeImage = Math.min(activeImage, images.length - 1);
    mainImage.src = images[activeImage];
    const localizedTitle = currentProduct?.shortName || t(isSweatshirt ? "product.sweatshirtTitle" : "product.shirtTitle");
    const localizedColour = currentProduct?.colour || colour;
    mainImage.alt = `${localizedTitle} - ${localizedColour}`;
    thumbs.innerHTML = images.map((src, index) => `<button class="gallery-thumb ${index === activeImage ? "active" : ""}" data-image-index="${index}" aria-label="${t("product.showImage")} ${index + 1}"><img src="${src}" alt="${localizedTitle} image ${index + 1}"></button>`).join("");
    const multiple = images.length > 1;
    document.querySelectorAll(".gallery-arrow").forEach(button => { button.hidden = !multiple; });
  }

  function setColour(next) {
    colour = next;
    activeImage = 0;
    const selected = $("#selectedColour");
    if (selected) selected.textContent = next[0].toUpperCase() + next.slice(1);
    document.querySelectorAll(".colour-option").forEach(button => button.classList.toggle("active", button.dataset.colour === next));
    if (currentProduct) {
      const id = isSweatshirt ? `statement-sweatshirt-${next}` : `signature-shirt-${next}`;
      currentProduct = window.BTF_PRODUCTS?.find(product => product.id === id) || currentProduct;
    }
    drawGallery();
    history.replaceState({}, "", productUrl());
    if (currentProduct) refreshProduct(currentProduct);
  }

  function setAvailability(product) {
    const button = $("#addToBag");
    const unavailable = product.available === false || (product.trackInventory && Number(product.stock || 0) <= 0);
    button.disabled = unavailable;
    button.classList.toggle("is-unavailable", unavailable);
    button.textContent = unavailable ? (product.trackInventory && Number(product.stock || 0) <= 0 ? t("product.outOfStock") : t("product.coming")) : t("product.add");
    button.setAttribute("aria-disabled", String(unavailable));
    $("#availabilityMessage").textContent = unavailable ? (product.trackInventory && Number(product.stock || 0) <= 0 ? t("product.unavailableBody") : t("product.comingBody")) : t("product.availableNow");
    $("#availabilityMessage").hidden = false;
    $("#sizeSelector").hidden = false;
    $("#quantityRow").hidden = false;
  }

  function refreshProduct(product) {
    currentProduct = product;
    isSweatshirt = String(product.category || "").toLowerCase() === "sweatshirts" || product.id.startsWith("statement-sweatshirt-");
    $("#productTitle").textContent = product.shortName || product.name;
    $("#breadcrumbName").textContent = product.shortName || product.name;
    $("#productShortline").textContent = product.description || (isSweatshirt ? t("product.shortSweat") : t("product.shortShirt"));
    $("#productPrice").textContent = money(product.priceEur);
    $("#quantityTotalLabel").textContent = `${t("product.totalFor")} ${quantity}:`;
    $("#quantityTotal").textContent = money(Number(product.priceEur) * quantity);
    $("#productTotalLine").hidden = false;
    $("#productBrand").textContent = "BORNTOFLEX";
    if (product.colour) $("#selectedColour").textContent = product.colour;
    const descriptionText = $("#productDescription p");
    if (descriptionText && product.description) descriptionText.textContent = product.description;
    const status = product.available === false || (product.trackInventory && Number(product.stock || 0) <= 0);
    $("#comingSoonPanel").hidden = true;
    $("#sweatshirtStory").hidden = !isSweatshirt;
    if (isSweatshirt) {
      const colourButtons = [...document.querySelectorAll(".colour-option")];
      if (colourButtons[0]) {
        colourButtons[0].dataset.colour = "cream";
        colourButtons[0].setAttribute("aria-label", "Cream");
        colourButtons[0].querySelector("span").className = "swatch-cream";
      }
      if (colourButtons[1]) {
        colourButtons[1].dataset.colour = "black";
        colourButtons[1].setAttribute("aria-label", "Black");
      }
    } else {
      const colourButtons = [...document.querySelectorAll(".colour-option")];
      if (colourButtons[0]) { colourButtons[0].dataset.colour = "white"; colourButtons[0].setAttribute("aria-label", "White"); colourButtons[0].querySelector("span").className = "swatch-white"; }
      if (colourButtons[1]) { colourButtons[1].dataset.colour = "black"; colourButtons[1].setAttribute("aria-label", "Black"); colourButtons[1].querySelector("span").className = "swatch-black"; }
    }
    document.querySelectorAll(".colour-option").forEach(button => button.classList.toggle("active", button.dataset.colour === colour));
    setAvailability(product);
    document.title = `${product.shortName || product.name} | BORNTOFLEX`;
    drawGallery();
  }

  thumbs.addEventListener("click", event => {
    const button = event.target.closest("[data-image-index]");
    if (!button) return;
    activeImage = Number(button.dataset.imageIndex);
    drawGallery();
  });
  $("#galleryPrev").addEventListener("click", () => { activeImage = (activeImage + galleryImages().length - 1) % galleryImages().length; drawGallery(); });
  $("#galleryNext").addEventListener("click", () => { activeImage = (activeImage + 1) % galleryImages().length; drawGallery(); });
  document.querySelectorAll(".colour-option").forEach(button => button.addEventListener("click", () => setColour(button.dataset.colour)));
  document.querySelectorAll(".size-options button").forEach(button => button.addEventListener("click", () => {
    selectedSize = button.textContent.trim();
    document.querySelectorAll(".size-options button").forEach(option => option.classList.toggle("selected", option === button));
    $("#sizeError").classList.remove("show");
  }));

  const updateQuantity = next => {
    quantity = Math.max(1, Math.min(20, next));
    $("#quantityValue").textContent = quantity;
    $("#quantityTotalLabel").textContent = `${t("product.totalFor")} ${quantity}:`;
    $("#quantityTotal").textContent = money(Number(currentProduct?.priceEur || 0) * quantity);
  };
  $("#quantityMinus").addEventListener("click", () => updateQuantity(quantity - 1));
  $("#quantityPlus").addEventListener("click", () => updateQuantity(quantity + 1));
  window.addEventListener("btf:languagechange", () => {
    if (currentProduct) refreshProduct(currentProduct);
    updateQuantity(quantity);
  });

  $("#addToBag").addEventListener("click", () => {
    if (!currentProduct || $("#addToBag").disabled) return;
    if (!selectedSize) { $("#sizeError").classList.add("show"); return; }
    const product = currentProduct;
    const key = `${product.id}-${selectedSize}`;
    window.BTF.addToBag({
      key, productId: product.id, name: product.name,
      colour: product.colour || colour[0].toUpperCase() + colour.slice(1),
      size: selectedSize, price: Number(product.priceEur), qty: quantity,
      image: product.images?.[0] || imageFallback(colour), images: product.images || []
    });
  });

  const sizeModal = $("#sizeModal");
  $("#sizeGuide")?.addEventListener("click", () => sizeModal.classList.add("open"));
  $(".size-modal-close")?.addEventListener("click", () => sizeModal.classList.remove("open"));
  sizeModal?.addEventListener("click", event => { if (event.target === sizeModal) sizeModal.classList.remove("open"); });

  fetch("/.netlify/functions/catalog", { headers: { Accept: "application/json" } })
    .then(response => response.ok ? response.json() : Promise.reject(new Error("Catalogue unavailable")))
    .then(data => {
      window.BTF_PRODUCTS = Array.isArray(data.products) ? data.products : [];
      let product = productIdParam ? window.BTF_PRODUCTS.find(item => item.id === productIdParam) : null;
      if (!product) {
        const id = isSweatshirt ? `statement-sweatshirt-${colour}` : `signature-shirt-${colour}`;
        product = window.BTF_PRODUCTS.find(item => item.id === id);
      }
      currentProduct = product || defaultProduct();
      const productColour = String(currentProduct.colour || colour).toLowerCase();
      colour = productColour;
      refreshProduct(currentProduct);
      const initialSize = currentProduct.sizes?.[0];
      if (initialSize) {
        const button = [...document.querySelectorAll(".size-options button")].find(option => option.textContent.trim() === initialSize);
        if (button && currentProduct.available !== false) button.click();
      }
    })
    .catch(() => { currentProduct = defaultProduct(); refreshProduct(currentProduct); });
})();
