(() => {
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const money = value => `GH₵${Number(value).toFixed(2)}`;
  const getBag = () => {
    try { return JSON.parse(localStorage.getItem("btf-bag") || "[]"); }
    catch (_) { return []; }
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
      container.innerHTML = `<div class="empty-cart"><i class="fa-solid fa-bag-shopping"></i>Your bag is currently empty.<br><a class="underlined-link" href="shop.html">Explore the collection</a></div>`;
    } else {
      container.innerHTML = bag.map(item => {
        const img = item.image || `images/shirt-${item.colour || "black"}-front.jpeg`;
        const details = [item.colour, item.size ? `Size ${item.size}` : ""].filter(Boolean).join(" · ");
        return `<article class="cart-line" data-key="${item.key}">
          <img src="${img}" alt="">
          <div><h3>${item.name}</h3><p>${details}</p>
            <div class="cart-line-controls"><button type="button" data-qty="-1" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button type="button" data-qty="1" aria-label="Increase quantity">+</button><button type="button" class="cart-remove" data-remove>Remove</button></div>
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
      const existing = bag.find(product => product.key === item.key);
      if (existing) existing.qty += item.qty;
      else bag.push(item);
      saveBag(bag);
      renderBag();
      openDrawer(cartDrawer);
    },
    openCart() { renderBag(); openDrawer(cartDrawer); },
    closeDrawers
  };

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

  $(".newsletter-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const email = $("#newsletterEmail")?.value.trim();
    if (email) {
      alert("Thank you. You are on the BORNTOFLEX mailing list.");
      event.target.reset();
    }
  });

  // Persistent English / Dutch storefront language selector.
  const translations = {
    "New Arrivals":"Nieuw binnen","Clothing":"Kleding","Shirts":"Shirts","Sweatshirts":"Sweatshirts","Our Story":"Ons verhaal",
    "Shop the collection":"Bekijk de collectie","Shop all":"Alles bekijken","Customer Care":"Klantenservice","Explore":"Ontdek",
    "About":"Over ons","Contact":"Contact","Delivery information":"Bezorginformatie","Returns":"Retourneren",
    "Signature Shirt":"Signature T-shirt","Statement Sweatshirt":"Statement-sweatshirt","White":"Wit","Black":"Zwart",
    "Checkout":"Afrekenen","Enter your details for delivery.":"Vul je gegevens in voor bezorging.",
    "Contact details":"Contactgegevens","Delivery address":"Bezorgadres","Email address":"E-mailadres","Phone number":"Telefoonnummer",
    "First name":"Voornaam","Last name":"Achternaam","Street address":"Straat en huisnummer","City":"Plaats","Region":"Regio",
    "Delivery":"Bezorging","Order summary":"Besteloverzicht","Back to shopping":"Terug naar de winkel",
    "CONTINUE TO PAYMENT":"DOORGAAN NAAR BETALEN","Your shopping bag":"Je winkelmandje","Continue shopping":"Verder winkelen"
  };
  const languageControls = [...document.querySelectorAll(".site-language")];
  const applyLanguage = language => {
    document.documentElement.lang = language;
    document.querySelectorAll("nav a, .footer-column h3, .footer-column a, .product-name, .product-colour, .checkout-section h2, .checkout-section label, .checkout-heading>p:last-child, .checkout-heading h1, .order-summary h2, .pay-button").forEach(el => {
      if (!el.dataset.originalText) el.dataset.originalText = el.textContent.trim();
      const original = el.dataset.originalText;
      const translated = translations[original];
      if (translated) {
        const textNode = [...el.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
        if (textNode) textNode.textContent = textNode.textContent.replace(original, translated);
        else if (el.children.length === 0) el.textContent = translated;
      }
    });
    languageControls.forEach(control => control.value = language);
    localStorage.setItem("btf-language", language);
  };
  const savedLanguage = localStorage.getItem("btf-language") || "en";
  languageControls.forEach(control => control.addEventListener("change", () => applyLanguage(control.value)));
  if (savedLanguage === "nl") applyLanguage("nl");
})();
