(() => {
  const money = value => `GH₵${Number(value).toFixed(2)}`;
  const bag = (() => { try { return JSON.parse(localStorage.getItem("btf-bag") || "[]"); } catch(_) { return []; } })();
  const itemsRoot = document.getElementById("summaryItems");
  const subtotal = bag.reduce((sum,item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
  const delivery = () => Number(document.querySelector('input[name="delivery"]:checked')?.value || 0);
  const processingFee = () => Math.round((subtotal + delivery()) * 0.0295 * 100) / 100;
  if (!bag.length) {
    itemsRoot.innerHTML = `<p class="empty-summary">Your bag is empty. <a href="shop.html">Return to the collection.</a></p>`;
  } else {
    itemsRoot.innerHTML = bag.map(item => `<div class="summary-item"><img src="${item.image || `images/shirt-${(item.colour||"black").toLowerCase()}-front.jpeg`}" alt=""><div><h3>${item.name}</h3><p>${item.colour || ""}${item.size ? ` · Size ${item.size}` : ""}</p><p>Quantity: ${item.qty}</p></div><strong>${money(item.price * item.qty)}</strong></div>`).join("");
  }
  function renderTotals() {
    const fee = processingFee();
    document.getElementById("subtotal").textContent = money(subtotal);
    document.getElementById("delivery").textContent = money(delivery());
    document.getElementById("processing").textContent = money(fee);
    document.getElementById("total").textContent = money(subtotal + delivery() + fee);
  }
  document.querySelectorAll('input[name="delivery"]').forEach(input => input.addEventListener("change", renderTotals));
  renderTotals();

  const jvoModal = document.getElementById("jvoModal");
  document.querySelectorAll("[data-jvo-open]").forEach(link => link.addEventListener("click", event => { event.preventDefault(); jvoModal.classList.add("open"); }));
  document.querySelector(".jvo-close")?.addEventListener("click", () => jvoModal.classList.remove("open"));
  jvoModal?.addEventListener("click", event => { if(event.target === jvoModal) jvoModal.classList.remove("open"); });
  document.addEventListener("keydown", event => { if(event.key === "Escape") { jvoModal?.classList.remove("open"); document.getElementById("checkoutModal")?.classList.remove("open"); } });

  const modal = document.getElementById("checkoutModal");
  document.getElementById("checkoutForm").addEventListener("submit", event => {
    event.preventDefault();
    if (!bag.length) { alert("Your bag is empty. Please return to the collection."); return; }
    const ids = ["email","phone","firstName","lastName","address","city"];
    let valid = true;
    ids.forEach(id => {
      const field = document.getElementById(id);
      if (!field.value.trim() || (id === "email" && !field.value.includes("@"))) { field.style.borderColor = "#a33"; valid = false; }
      else field.style.borderColor = "#dcdcdc";
    });
    if (!valid) return;
    const order = {
      customer: Object.fromEntries(ids.map(id => [id, document.getElementById(id).value.trim()])),
      region: document.getElementById("region").value,
      note: document.getElementById("note").value,
      items: bag, subtotal, delivery: delivery(), processingFee: processingFee(),
      total: subtotal + delivery() + processingFee()
    };
    localStorage.setItem("btf-pending-order", JSON.stringify(order));
    modal.classList.add("open");
  });
  const returnToShop = () => { modal.classList.remove("open"); location.href = "shop.html"; };
  document.getElementById("modalClose").addEventListener("click", returnToShop);
  document.getElementById("modalOkay").addEventListener("click", returnToShop);
  modal.addEventListener("click", event => { if(event.target === modal) modal.classList.remove("open"); });
})();
