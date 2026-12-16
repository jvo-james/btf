(() => {
  const params = new URLSearchParams(location.search);
  const productParam = params.get("product");
  const isSweatshirt = productParam === "sweatshirt-cream" || productParam === "sweatshirt-black";
  let colour = isSweatshirt ? (productParam.endsWith("black") ? "black" : "cream") : (params.get("variant") === "black" ? "black" : "white");
  let quantity = 1;
  let selectedSize = "";
  let activeImage = 0;
  const shirtPrice = isSweatshirt ? 700 : 350;
  const euroPrice = isSweatshirt ? 55 : 40;
  const imageFor = (c, back=false) => isSweatshirt
    ? `images/sweatshirt-statement-${c}.webp`
    : `images/shirt-${c}-${back ? "back" : "front"}.jpeg`;
  const galleryImages = () => {
    if (isSweatshirt) return [imageFor(colour)];
    if (colour === "white") return [
      imageFor(colour),
      imageFor(colour, true),
      "images/campaign-white-story.jpeg",
      "images/campaign-white-portrait.jpeg"
    ];
    return [
      imageFor(colour),
      imageFor(colour, true),
      "images/campaign-black-hallway.jpeg",
      "images/campaign-black-editorial.jpeg"
    ];
  };
  const title = isSweatshirt ? "Statement Sweatshirt" : "Signature Shirt";
  const $ = s => document.querySelector(s);
  const mainImage = $("#mainProductImage");
  const thumbs = $("#galleryThumbnails");
  const money = window.BTF?.money || (n => `GH₵${Number(n).toFixed(2)}`);

  $("#productTitle").textContent = title;
  $("#breadcrumbName").textContent = title;
  $("#productShortline").textContent = isSweatshirt ? "A design about the strength it takes to keep going." : "An everyday essential with a point of view.";
  if (isSweatshirt) {
    document.title = `${title} | BORNTOFLEX`;
    $("#productBrand").textContent = "BORNTOFLEX";
    $("#productPrice").textContent = `GH₵${shirtPrice} / €${euroPrice}`;
    $("#productTotalLine").hidden = true;
    $("#sizeSelector").hidden = true;
    $("#quantityRow").hidden = true;
    $("#addToBag").hidden = true;
    $("#colourSelector").hidden = true;
    $("#productDescription").hidden = true;
    $("#productDetails").hidden = true;
    $("#comingSoonPanel").hidden = false;
    $("#sweatshirtStory").hidden = false;
    $("#you-may-like")?.remove();
  }

  function drawGallery() {
    const imgs = galleryImages();
    activeImage = Math.min(activeImage, imgs.length - 1);
    mainImage.src = imgs[activeImage];
    mainImage.alt = `${title} in ${colour}`;
    thumbs.innerHTML = imgs.map((src,index) => `<button class="gallery-thumb ${index===activeImage?"active":""}" data-image-index="${index}" aria-label="Show product image ${index+1}"><img src="${src}" alt="${title} image ${index+1}"></button>`).join("");
  }
  if (isSweatshirt) {
    document.querySelectorAll(".gallery-arrow").forEach(button => button.hidden = true);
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
    document.querySelectorAll(".size-options button").forEach(x => x.classList.toggle("selected", x === button));
    $("#sizeError").classList.remove("show");
  }));

  const quantityValue = $("#quantityValue");
  function updateQuantity(next) {
    quantity = Math.max(1, Math.min(20, next));
    quantityValue.textContent = quantity;
    $("#quantityTotalLabel").textContent = `Total for ${quantity}:`;
    $("#quantityTotal").textContent = money(shirtPrice * quantity);
  }
  $("#quantityMinus").addEventListener("click", () => updateQuantity(quantity - 1));
  $("#quantityPlus").addEventListener("click", () => updateQuantity(quantity + 1));
  updateQuantity(1);

  $("#addToBag").addEventListener("click", () => {
    if (!selectedSize) { $("#sizeError").classList.add("show"); return; }
    const key = `signature-${colour}-${selectedSize}`;
    window.BTF.addToBag({
      key, name: "BORNTOFLEX Signature Shirt", colour: colour[0].toUpperCase()+colour.slice(1),
      size: selectedSize, price: shirtPrice, qty: quantity, image: imageFor(colour)
    });
  });

  const sizeModal = $("#sizeModal");
  $("#sizeGuide")?.addEventListener("click", () => sizeModal.classList.add("open"));
  $(".size-modal-close")?.addEventListener("click", () => sizeModal.classList.remove("open"));
  sizeModal?.addEventListener("click", event => { if(event.target === sizeModal) sizeModal.classList.remove("open"); });
})();
