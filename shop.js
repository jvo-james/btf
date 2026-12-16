(() => {
  const params = new URLSearchParams(location.search);
  const categoryParam = params.get("category") || "all";
  const query = (params.get("q") || "").trim().toLowerCase();
  const tabs = [...document.querySelectorAll(".category-tabs a")];
  const resultCount = document.getElementById("resultCount");
  const grid = document.getElementById("productGrid");
  const drawer = document.getElementById("filterDrawer");
  const backdrop = document.getElementById("filterBackdrop");
  const t = key => window.BTFI18n?.t(key) || key;
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
  const money = value => window.BTF?.money ? window.BTF.money(value) : `€${Number(value || 0).toFixed(2)}`;
  let catalogue = [];

  const openFilter = () => { drawer.classList.add("open"); backdrop.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); };
  const closeFilter = () => { drawer.classList.remove("open"); backdrop.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); };
  document.getElementById("filterToggle")?.addEventListener("click", openFilter);
  document.getElementById("filterClose")?.addEventListener("click", closeFilter);
  backdrop?.addEventListener("click", closeFilter);
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeFilter(); });

  const productUrl = product => {
    if (product.id.startsWith("signature-shirt-")) return `product.html?variant=${encodeURIComponent(product.colour.toLowerCase())}`;
    if (product.id.startsWith("statement-sweatshirt-")) return `product.html?product=sweatshirt-${encodeURIComponent(product.colour.toLowerCase())}`;
    return `product.html?id=${encodeURIComponent(product.id)}`;
  };

  function renderCards() {
    if (!grid || !catalogue.length) return;
    grid.innerHTML = catalogue.filter(product => !product.archived).map(product => {
      const url = productUrl(product);
      const images = Array.isArray(product.images) ? product.images : [];
      const first = images[0] || "images/brand-reference.jpeg";
      const second = images[1] || "";
      const unavailable = product.available === false;
      const category = escapeHtml(product.category || "clothing");
      const colour = escapeHtml(product.colour || "");
      const name = escapeHtml(product.shortName || product.name);
      const imageMarkup = `<img src="${escapeHtml(first)}" alt="${escapeHtml(product.name)} in ${colour}" loading="lazy">${second ? `<img class="product-hover-image" src="${escapeHtml(second)}" alt="Back view of ${escapeHtml(product.name)}" loading="lazy">` : ""}`;
      const statusMarkup = unavailable ? `<p class="coming-label">${escapeHtml(t(product.available === false && product.trackInventory && Number(product.stock) <= 0 ? "product.outOfStock" : "product.coming"))}</p>` : "";
      const shirtSwatches = product.id.startsWith("signature-shirt-") ? `<div class="product-swatches"><a class="swatch ${colour.toLowerCase() === "white" ? "selected" : ""}" href="product.html?variant=white" aria-label="White"></a><a class="swatch swatch-black ${colour.toLowerCase() === "black" ? "selected" : ""}" href="product.html?variant=black" aria-label="Black"></a></div>` : "";
      return `<article class="product-card ${unavailable ? "coming-product" : ""}" data-id="${escapeHtml(product.id)}" data-category="${category}" data-colour="${colour}" data-name="${escapeHtml(`${product.name} ${product.colour}`.toLowerCase())}" data-price="${Number(product.priceEur || 0)}" data-available="${!unavailable}">
        <a class="product-image" href="${url}">${imageMarkup}</a>
        <div class="product-info"><p class="product-brand">BORN<span class="brand-to">TO</span>FLEX</p><a class="product-name" href="${url}">${name}</a><p class="product-colour">${colour}</p>${shirtSwatches}${statusMarkup}<p class="product-price">${money(product.priceEur)}</p></div>
      </article>`;
    }).join("");
    applyFilters();
  }

  function updateResultCount(visible) {
    if (!resultCount) return;
    if (query) {
      resultCount.innerHTML = `<span>${t("shop.results")}</span> <span>“${escapeHtml(query)}”</span>`;
      return;
    }
    const count = visible.length;
    const pluralKey = count === 1 ? "shop.piece" : "shop.pieces";
    resultCount.innerHTML = `<span>${count}</span> <span>${t(pluralKey)}</span> <span>${t("shop.inCollection")}</span>`;
  }

  function applyFilters() {
    const cards = [...document.querySelectorAll(".product-card")];
    const colours = [...document.querySelectorAll(".colour-filter:checked")].map(input => input.value.toLowerCase());
    const availableToggle = document.getElementById("availableOnly");
    const availableOnly = Boolean(availableToggle?.checked);
    cards.forEach(card => {
      const categoryMatches = categoryParam === "all" || categoryParam === "new" || categoryParam === "clothing" || card.dataset.category === categoryParam;
      const queryMatches = !query || card.dataset.name.includes(query) || card.dataset.category.includes(query);
      const colourMatches = !colours.length || colours.includes(card.dataset.colour.toLowerCase());
      const availableMatches = !availableOnly || card.dataset.available === "true";
      card.hidden = !(categoryMatches && queryMatches && colourMatches && availableMatches);
    });
    const visible = cards.filter(card => !card.hidden);
    updateResultCount(visible);
    if (document.querySelector('input[name="sort"]:checked')?.value === "price") {
      visible.sort((a, b) => Number(a.dataset.price || 999999) - Number(b.dataset.price || 999999));
      visible.forEach(card => grid.appendChild(card));
    }
    tabs.forEach(tab => tab.classList.toggle("active", tab.dataset.category === categoryParam || (categoryParam === "clothing" && tab.dataset.category === "all")));
  }

  document.getElementById("applyFilters")?.addEventListener("click", () => { applyFilters(); closeFilter(); });
  document.getElementById("clearFilters")?.addEventListener("click", () => {
    document.querySelectorAll(".colour-filter").forEach(input => input.checked = false);
    document.getElementById("availableOnly").checked = false;
    const recommended = document.querySelector('input[name="sort"][value="recommended"]');
    if (recommended) recommended.checked = true;
    applyFilters();
  });
  window.addEventListener("btf:languagechange", () => { renderCards(); });

  fetch("/.netlify/functions/catalog", { headers: { Accept: "application/json" } })
    .then(response => response.ok ? response.json() : Promise.reject(new Error("Catalogue unavailable")))
    .then(data => { catalogue = Array.isArray(data.products) ? data.products : []; if (catalogue.length) renderCards(); else applyFilters(); })
    .catch(() => applyFilters());
})();
