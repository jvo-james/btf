(() => {
  const money = value => `GH₵${Number(value).toFixed(2)}`;
  const bag = (() => { try { return JSON.parse(localStorage.getItem("btf-bag") || "[]"); } catch(_) { return []; } })();
  const itemsRoot = document.getElementById("summaryItems");
  const subtotal = bag.reduce((sum,item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
  const delivery = null; // Delivery is quoted after the address is confirmed.
  const processingFee = () => Math.round(subtotal * 0.0295 * 100) / 100;
  const itemsMarkup = !bag.length
    ? `<p class="empty-summary">Your bag is empty. <a href="shop.html">Return to the collection.</a></p>`
    : bag.map(item => `<div class="summary-item"><img src="${item.image || `images/shirt-${(item.colour||"black").toLowerCase()}-front.jpeg`}" alt=""><div><h3>${item.name}</h3><p>${item.colour || ""}${item.size ? ` · Size ${item.size}` : ""}</p><p>Quantity: ${item.qty}</p></div><strong>${money(item.price * item.qty)}</strong></div>`).join("");
  document.getElementById("summaryItems").innerHTML = itemsMarkup;
  document.getElementById("summaryItemsMobile").innerHTML = itemsMarkup;
  function renderTotals() {
    const fee = processingFee();
    ["subtotal","subtotalMobile"].forEach(id => document.getElementById(id).textContent = money(subtotal));
    ["delivery","deliveryMobile"].forEach(id => document.getElementById(id).textContent = "Estimated after checkout");
    ["processing","processingMobile"].forEach(id => document.getElementById(id).textContent = money(fee));
    ["total","totalMobile"].forEach(id => document.getElementById(id).textContent = money(subtotal + fee));
  }
  renderTotals();

  const jvoModal = document.getElementById("jvoModal");
  document.querySelectorAll("[data-jvo-open]").forEach(link => link.addEventListener("click", event => { event.preventDefault(); jvoModal.classList.add("open"); }));
  document.querySelector(".jvo-close")?.addEventListener("click", () => jvoModal.classList.remove("open"));
  jvoModal?.addEventListener("click", event => { if(event.target === jvoModal) jvoModal.classList.remove("open"); });
  document.addEventListener("keydown", event => { if(event.key === "Escape") { jvoModal?.classList.remove("open"); document.getElementById("checkoutModal")?.classList.remove("open"); } });


  const flagFor = code => String.fromCodePoint(...code.toUpperCase().split("").map(c => 127397 + c.charCodeAt(0)));
  [...country.options].forEach(option => {
    if (option.value && /^[A-Z]{2}$/.test(option.value) && !option.textContent.trim().startsWith(flagFor(option.value))) option.textContent = `${flagFor(option.value)} ${option.textContent}`;
  });
  document.querySelectorAll(".site-language").forEach(select => {
    select.value = localStorage.getItem("btf-language") || "en";
    select.addEventListener("change", () => {
      localStorage.setItem("btf-language", select.value);
      if (select.value === "nl") {
        const map = {"Checkout":"Afrekenen","Enter your details for delivery.":"Vul je gegevens in voor bezorging.","Contact details":"Contactgegevens","Delivery address":"Bezorgadres","Email address":"E-mailadres","Phone number":"Telefoonnummer","First name":"Voornaam","Last name":"Achternaam","Street address":"Straat en huisnummer","Delivery":"Bezorging","Order summary":"Besteloverzicht","Back to shopping":"Terug naar de winkel"};
        document.querySelectorAll("h1,h2,label,.checkout-heading>p:last-child,.checkout-header>a:last-child").forEach(el => {
          const original = el.dataset.en || el.textContent.trim(); el.dataset.en = original;
          if (map[original]) el.textContent = map[original];
        });
      } else location.reload();
    });
  });
  if (localStorage.getItem("btf-language") === "nl") {
    document.querySelector(".site-language")?.dispatchEvent(new Event("change"));
  }
  const country = document.getElementById("country");
  const groups = {
    GH: document.getElementById("ghanaFields"),
    NL: document.getElementById("netherlandsFields"),
    US: document.getElementById("usFields"),
    OTHER: document.getElementById("otherFields")
  };
  const countryInputs = {
    GH: ["address","city","region"],
    NL: ["nlStreet","nlPostcode","nlCity","nlProvince"],
    US: ["usStreet","usCity","usState","usZip"],
    OTHER: ["otherStreet","otherCity","otherRegion","otherPostcode"]
  };
  function updateCountryFields() {
    const selected = country.value;
    Object.entries(groups).forEach(([key, el]) => el.hidden = key !== (groups[selected] ? selected : "OTHER"));
    Object.entries(countryInputs).forEach(([key, ids]) => ids.forEach(id => {
      const field = document.getElementById(id);
      field.required = key === (groups[selected] ? selected : "OTHER");
    }));
    const dial = document.getElementById("dialCode");
    if (selected === "GH") dial.value = "+233";
    else if (selected === "NL") dial.value = "+31";
    else if (selected === "US") dial.value = "+1";
  }
  country.addEventListener("change", updateCountryFields);
  updateCountryFields();

  const modal = document.getElementById("checkoutModal");
  document.getElementById("checkoutForm").addEventListener("submit", event => {
    event.preventDefault();
    if (!bag.length) { alert("Your bag is empty. Please return to the collection."); return; }
    const activeGroup = groups[country.value] ? country.value : "OTHER";
    const requiredIds = ["email","phone","firstName","lastName",...countryInputs[activeGroup]];
    let valid = true;
    requiredIds.forEach(id => {
      const field = document.getElementById(id);
      if (!field.value.trim() || (id === "email" && !field.value.includes("@"))) { field.style.borderColor = "#a33"; valid = false; }
      else field.style.borderColor = "#dcdcdc";
    });
    if (!valid) return;
    const order = {
      customer: {
        email: document.getElementById("email").value.trim(),
        phone: `${document.getElementById("dialCode").value} ${document.getElementById("phone").value.trim()}`,
        firstName: document.getElementById("firstName").value.trim(),
        lastName: document.getElementById("lastName").value.trim()
      },
      country: country.value,
      address: Object.fromEntries(countryInputs[activeGroup].map(id => [id, document.getElementById(id).value.trim()])),
      note: document.getElementById("note").value,
      items: bag, subtotal, delivery: "Estimated after checkout", processingFee: processingFee(),
      totalBeforeDelivery: subtotal + processingFee()
    };
    localStorage.setItem("btf-pending-order", JSON.stringify(order));
    modal.classList.add("open");
  });
  const returnToShop = () => { modal.classList.remove("open"); location.href = "shop.html"; };
  document.getElementById("modalClose").addEventListener("click", returnToShop);
  document.getElementById("modalOkay").addEventListener("click", returnToShop);
  modal.addEventListener("click", event => { if(event.target === modal) modal.classList.remove("open"); });
})();
