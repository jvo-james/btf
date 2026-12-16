(() => {
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const currentLanguage = () => window.BTFI18n?.getLanguage() || 'en';
  const t = key => window.BTFI18n?.t(key) || key;
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const money = value => {
    const locale = currentLanguage() === 'nl' ? 'nl-NL' : 'en-IE';
    const formatted = Number(value || 0).toLocaleString(locale, {minimumFractionDigits:2, maximumFractionDigits:2});
    return `€${formatted}`;
  };
  const normalizeCartItem = item => {
    const name = String(item?.name || '');
    const oldPrice = Number(item?.price);
    const storedEuroPrice = Number(item?.euroPrice);
    let price = Number.isFinite(storedEuroPrice) && storedEuroPrice > 0 ? storedEuroPrice : oldPrice;

    // Migrate existing carts that were saved before EUR became the store currency.
    if (price === 350 || oldPrice === 350) price = 40;
    if (price === 700 || oldPrice === 700) price = 55;
    if (!Number.isFinite(price) || price <= 0) price = /sweatshirt/i.test(name) ? 55 : 40;

    const normalized = {...item, price};
    delete normalized.euroPrice;
    return normalized;
  };
  const getBag = () => {
    let stored;
    try { stored = JSON.parse(localStorage.getItem("btf-bag") || "[]"); }
    catch (_) { return []; }
    const bag = Array.isArray(stored) ? stored.map(normalizeCartItem) : [];
    try {
      if (JSON.stringify(stored) !== JSON.stringify(bag)) localStorage.setItem("btf-bag", JSON.stringify(bag));
    } catch (_) {}
    return bag;
  };
  const saveBag = bag => {
    localStorage.setItem("btf-bag", JSON.stringify(bag));
    renderBag();
  };
  const cartDrawer = $("#cartDrawer");
  const searchDrawer = $("#searchDrawer");
  const mobileDrawer = $("#mobileDrawer");
  const overlay = $("#siteOverlay");
  const drawers = [cartDrawer, searchDrawer, mobileDrawer].filter(Boolean);
  let activeDrawer = null;

  function updateHeader() {
    const header = $("#siteHeader");
    if (!header) return;
    const y = window.scrollY;
    const isHome = document.body.classList.contains("home-page");
    const down = y > (updateHeader.lastY ?? 0);
    header.classList.toggle("header-solid", !isHome || y > 28);
    if (y > 145 && down) header.classList.add("header-hidden");
    if (!down || y < 35) header.classList.remove("header-hidden");
    updateHeader.lastY = y;
  }
  window.addEventListener("scroll", updateHeader, {passive:true});
  updateHeader();

  function closeDrawers() {
    drawers.forEach(drawer => {
      drawer.classList.remove("open");
      drawer.setAttribute("aria-hidden", "true");
    });
    overlay?.classList.remove("open");
    document.body.classList.remove("drawer-open");
    activeDrawer = null;
  }
  function openDrawer(drawer) {
    if (!drawer) return;
    closeDrawers();
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    overlay?.classList.add("open");
    document.body.classList.add("drawer-open");
    activeDrawer = drawer;
  }
  function renderBag() {
    const bag = getBag();
    const count = bag.reduce((sum, item) => sum + Number(item.qty || 0), 0);
    $$(".bag-count").forEach(el => el.textContent = count);
    const container = $("#cartItems");
    if (!container) return;
    if (!bag.length) {
      container.innerHTML = `<div class="empty-cart"><i class="fa-solid fa-bag-shopping"></i>${t('drawer.empty')}<br><a class="underlined-link" href="shop.html">${t('drawer.explore')}</a></div>`;
    } else {
      container.innerHTML = bag.map(item => {
        const img = item.image || `images/shirt-${String(item.colour || "black").toLowerCase()}-front.jpeg`;
        const colour = String(item.colour || '').toLowerCase();
        const localizedColour = colour === 'white' ? t('shop.white') : colour === 'black' ? t('shop.black') : colour === 'cream' ? t('shop.cream') : item.colour;
        const productName = /sweatshirt/i.test(item.name || '') ? t('product.sweatshirtTitle') : /shirt/i.test(item.name || '') ? t('product.shirtTitle') : item.name;
        const details = [localizedColour, item.size ? `${t('product.size')} ${item.size}` : ""].filter(Boolean).join(" · ");
        return `<article class="cart-line" data-key="${escapeHtml(item.key)}">
          <img src="${escapeHtml(img)}" alt="">
          <div><h3>${escapeHtml(productName)}</h3><p>${escapeHtml(details)}</p>${item.unavailable ? `<small class="cart-unavailable">${escapeHtml(t('product.outOfStock'))}</small>` : ''}
            <div class="cart-line-controls"><button type="button" data-qty="-1" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button type="button" data-qty="1" aria-label="Increase quantity">+</button><button type="button" class="cart-remove" data-remove>${t('drawer.remove')}</button></div>
          </div>
          <strong class="cart-line-price">${money(item.price * item.qty)}</strong>
        </article>`;
      }).join("");
    }
    const subtotal = bag.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
    const subtotalEl = $("#cartSubtotal");
    if (subtotalEl) subtotalEl.textContent = money(subtotal);
  }
  renderBag();
  window.addEventListener('btf:languagechange', renderBag);

  $$(".cart-open").forEach(button => button.addEventListener("click", () => {
    renderBag();
    openDrawer(cartDrawer);
  }));
  $$(".search-open").forEach(button => button.addEventListener("click", () => openDrawer(searchDrawer)));
  $$(".mobile-menu").forEach(button => button.addEventListener("click", () => {
    button.setAttribute("aria-expanded", "true");
    openDrawer(mobileDrawer);
  }));
  $$("[data-close-drawer]").forEach(button => button.addEventListener("click", closeDrawers));
  overlay?.addEventListener("click", closeDrawers);
  drawers.forEach(drawer => drawer?.addEventListener("click", event => {
    if (event.target.closest("a") && drawer === mobileDrawer) closeDrawers();
  }));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeDrawers();
      $("#jvoModal")?.classList.remove("open");
    }
  });

  $("#cartItems")?.addEventListener("click", event => {
    const row = event.target.closest(".cart-line");
    if (!row) return;
    const key = row.dataset.key;
    const bag = getBag();
    const item = bag.find(product => product.key === key);
    if (!item) return;
    if (event.target.closest("[data-remove]")) {
      saveBag(bag.filter(product => product.key !== key));
      return;
    }
    const changeButton = event.target.closest("[data-qty]");
    if (changeButton) {
      item.qty = Math.max(1, Number(item.qty) + Number(changeButton.dataset.qty));
      saveBag(bag);
    }
  });

  // Shared cart API used by product.js.
  window.BTF = {
    money,
    getBag,
    saveBag,
    addToBag(item) {
      const bag = getBag();
      const normalizedItem = normalizeCartItem(item);
      const existing = bag.find(product => product.key === normalizedItem.key);
      if (existing) existing.qty += normalizedItem.qty;
      else bag.push(normalizedItem);
      saveBag(bag);
      renderBag();
      openDrawer(cartDrawer);
    },
    openCart() { renderBag(); openDrawer(cartDrawer); },
    closeDrawers
  };

  // Keep saved cart pricing aligned with the current server catalogue, including
  // price changes made from the admin dashboard.
  fetch('/.netlify/functions/catalog', { headers:{Accept:'application/json'} })
    .then(response => response.ok ? response.json() : Promise.reject(new Error('Catalogue unavailable')))
    .then(data => {
      const products = new Map((data.products || []).map(product => [product.id, product]));
      const refreshed = getBag().map(item => {
        let productId = item.productId;
        if (!productId) {
          const colour = String(item.colour || 'white').toLowerCase();
          productId = /sweatshirt/i.test(item.name || '') ? `statement-sweatshirt-${colour}` : `signature-shirt-${colour}`;
        }
        const product = products.get(productId);
        if (!product) return {...item, unavailable:true};
        return {...item, productId, name:product.name, colour:product.colour, price:Number(product.priceEur), image:product.images?.[0] || item.image, images:product.images || item.images || [], unavailable:product.available === false};
      });
      if (JSON.stringify(refreshed) !== JSON.stringify(getBag())) saveBag(refreshed);
      else renderBag();
    })
    .catch(() => {});

  const jvoModal = $("#jvoModal");
  $$("[data-jvo-open]").forEach(link => link.addEventListener("click", event => {
    event.preventDefault();
    jvoModal?.classList.add("open");
    jvoModal?.setAttribute("aria-hidden", "false");
  }));
  $(".jvo-close")?.addEventListener("click", () => {
    jvoModal?.classList.remove("open");
    jvoModal?.setAttribute("aria-hidden", "true");
  });
  jvoModal?.addEventListener("click", event => {
    if (event.target === jvoModal) {
      jvoModal.classList.remove("open");
      jvoModal.setAttribute("aria-hidden", "true");
    }
  });

  $(".newsletter-form")?.addEventListener("submit", async event => {
    event.preventDefault();
    const email = $("#newsletterEmail")?.value.trim();
    if (!email) return;
    const button = event.target.querySelector('button[type="submit"]');
    const original = button?.textContent || "Subscribe";
    if (button) { button.disabled = true; button.textContent = currentLanguage() === "nl" ? "EVEN…" : "PLEASE WAIT…"; }
    try {
      const response = await fetch("/.netlify/functions/subscribe", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Subscription could not be completed.");
      alert(t("newsletter.success"));
      event.target.reset();
    } catch (error) {
      alert(error.message || (currentLanguage() === "nl" ? "Aanmelden is niet gelukt. Probeer het opnieuw." : "We could not subscribe you. Please try again."));
    } finally {
      if (button) { button.disabled = false; button.textContent = original; }
    }
  });

})();
