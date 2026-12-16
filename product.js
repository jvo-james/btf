(() => {
  const params = new URLSearchParams(location.search);
  const productParam = params.get("product");
  const isSweatshirt = productParam === "sweatshirt-cream" || productParam === "sweatshirt-black";
  let colour = isSweatshirt ? (productParam.endsWith("black") ? "black" : "cream") : (params.get("variant") === "black" ? "black" : "white");
  let quantity = 1;
  let selectedSize = "";
  let activeImage = 0;
  const price = isSweatshirt ? 55 : 40;
  const imageFor = (c, back=false) => isSweatshirt
    ? `images/sweatshirt-statement-${c}.webp`
    : `images/shirt-${c}-${back ? "back" : "front"}.jpeg`;
  const galleryImages = () => {
    if (isSweatshirt) return [imageFor(colour)];
    if (colour === "white") return [
      imageFor(colour), imageFor(colour, true),
      "images/campaign-white-story.jpeg", "images/campaign-white-portrait.jpeg"
    ];
    return [
      imageFor(colour), imageFor(colour, true),
      "images/campaign-black-hallway.jpeg", "images/campaign-black-editorial.jpeg"
    ];
  };
  const title = isSweatshirt ? "Statement Sweatshirt" : "Signature Shirt";
  const $ = selector => document.querySelector(selector);
  const t = key => window.BTFI18n?.t(key) || key;
  const money = value => window.BTF?.money
    ? window.BTF.money(value)
    : `€${Number(value || 0).toFixed(2)}`;
  const mainImage = $("#mainProductImage");
  const thumbs = $("#galleryThumbnails");

  $("#productTitle").textContent = title;
  $("#breadcrumbName").textContent = title;
  $("#productShortline").textContent = isSweatshirt
    ? "A design about the strength it takes to keep going."
    : "An everyday essential with a point of view.";
  if (isSweatshirt) {
    $("#productBrand").textContent = "BORNTOFLEX";
    $("#productTotalLine").hidden = true;
    $("#sizeSelector").hidden = true;
    $("#quantityRow").hidden = true;
    $("#addToBag").hidden = true;
    $("#colourSelector").hidden = true;
    $("#productDescription").hidden = true;
    $("#productDetails").hidden = true;
    $("#comingSoonPanel").hidden = false;
    $("#sweatshirtStory").hidden = false;
    $(".you-may-like")?.remove();
    document.querySelectorAll(".gallery-arrow").forEach(button => button.hidden = true);
  }

  function drawGallery() {
    const images = galleryImages();
    activeImage = Math.min(activeImage, images.length - 1);
    mainImage.src = images[activeImage];
    const localizedTitle = t(isSweatshirt ? 'product.sweatshirtTitle' : 'product.shirtTitle');
    const colourKey = colour === 'white' ? 'shop.white' : colour === 'black' ? 'shop.black' : 'shop.cream';
    const localizedColour = t(colourKey);
    mainImage.alt = `${localizedTitle} - ${localizedColour}`;
    thumbs.innerHTML = images.map((src,index) => `<button class="gallery-thumb ${index===activeImage?"active":""}" data-image-index="${index}" aria-label="${t('product.showImage')} ${index+1}"><img src="${src}" alt="${localizedTitle} image ${index+1}"></button>`).join("");
  }

  thumbs.addEventListener("click", event => {
    const button = event.target.closest("[data-image-index]");
    if (!button) return;
    activeImage = Number(button.dataset.imageIndex);
    drawGallery();
  });
  $("#galleryPrev").addEventListener("click", () => { activeImage = (activeImage + galleryImages().length - 1) % galleryImages().length; drawGallery(); });
  $("#galleryNext").addEventListener("click", () => { activeImage = (activeImage + 1) % galleryImages().length; drawGallery(); });

  function setColour(next) {
    colour = next;
    activeImage = 0;
    $("#selectedColour").textContent = next[0].toUpperCase() + next.slice(1);
    document.querySelectorAll(".colour-option").forEach(button => button.classList.toggle("active", button.dataset.colour === next));
    drawGallery();
    history.replaceState({}, "", isSweatshirt ? `product.html?product=sweatshirt-${next}` : `product.html?variant=${next}`);
  }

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
  }

  setColour(colour);
  document.querySelectorAll(".colour-option").forEach(button => button.addEventListener("click", () => setColour(button.dataset.colour)));
  document.querySelectorAll(".size-options button").forEach(button => button.addEventListener("click", () => {
    selectedSize = button.textContent;
    document.querySelectorAll(".size-options button").forEach(option => option.classList.toggle("selected", option === button));
    $("#sizeError").classList.remove("show");
  }));

  const quantityValue = $("#quantityValue");
  function updateQuantity(next) {
    quantity = Math.max(1, Math.min(20, next));
    quantityValue.textContent = quantity;
    $("#quantityTotalLabel").textContent = `${t('product.totalFor')} ${quantity}:`;
    $("#quantityTotal").textContent = money(price * quantity);
  }
  function refreshPrices() {
    $("#productPrice").textContent = money(price);
    if (!isSweatshirt) updateQuantity(quantity);
    document.title = `${t(isSweatshirt ? 'product.sweatshirtTitle' : 'product.shirtTitle')} | BORNTOFLEX`;
  }
  $("#quantityMinus").addEventListener("click", () => updateQuantity(quantity - 1));
  $("#quantityPlus").addEventListener("click", () => updateQuantity(quantity + 1));
  refreshPrices();
  window.addEventListener('btf:languagechange', () => { refreshPrices(); drawGallery(); });

  $("#addToBag").addEventListener("click", () => {
    if (!selectedSize) { $("#sizeError").classList.add("show"); return; }
    const key = `signature-${colour}-${selectedSize}`;
    window.BTF.addToBag({
      key, name: "BORNTOFLEX Signature Shirt", colour: colour[0].toUpperCase()+colour.slice(1),
      size: selectedSize, price, qty: quantity, image: imageFor(colour)
    });
  });

  const sizeModal = $("#sizeModal");
  $("#sizeGuide")?.addEventListener("click", () => sizeModal.classList.add("open"));
  $(".size-modal-close")?.addEventListener("click", () => sizeModal.classList.remove("open"));
  sizeModal?.addEventListener("click", event => { if(event.target === sizeModal) sizeModal.classList.remove("open"); });
})();
