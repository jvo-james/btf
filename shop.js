(() => {
  const cards = [...document.querySelectorAll(".product-card")];
  const params = new URLSearchParams(location.search);
  const categoryParam = params.get("category") || "all";
  const query = (params.get("q") || "").trim().toLowerCase();
  const tabs = [...document.querySelectorAll(".category-tabs a")];
  const resultCount = document.getElementById("resultCount");
  const drawer = document.getElementById("filterDrawer");
  const backdrop = document.getElementById("filterBackdrop");
  const openFilter = () => { drawer.classList.add("open"); backdrop.classList.add("open"); drawer.setAttribute("aria-hidden","false"); };
  const closeFilter = () => { drawer.classList.remove("open"); backdrop.classList.remove("open"); drawer.setAttribute("aria-hidden","true"); };
  document.getElementById("filterToggle")?.addEventListener("click", openFilter);
  document.getElementById("filterClose")?.addEventListener("click", closeFilter);
  backdrop?.addEventListener("click", closeFilter);
  document.addEventListener("keydown", e => { if(e.key === "Escape") closeFilter(); });

  function filterProducts() {
    const colours = [...document.querySelectorAll(".colour-filter:checked")].map(x => x.value);
    const availableOnly = document.getElementById("availableOnly").checked;
    cards.forEach(card => {
      const categoryMatches = categoryParam === "all" || categoryParam === "new" || categoryParam === "clothing" || card.dataset.category === categoryParam;
      const queryMatches = !query || card.dataset.name.toLowerCase().includes(query) || card.dataset.category.includes(query);
      const colourMatches = colours.length === 0 || colours.includes(card.dataset.colour);
      const availableMatches = !availableOnly || !card.classList.contains("coming-product");
      card.hidden = !(categoryMatches && queryMatches && colourMatches && availableMatches);
    });
    const visible = cards.filter(card => !card.hidden);
    resultCount.textContent = query ? `Search results for “${query}”` : `${visible.length} ${visible.length === 1 ? "piece" : "pieces"} in the collection`;
    if (document.querySelector('input[name="sort"]:checked')?.value === "price") {
      visible.sort((a,b) => Number(a.dataset.price || 999999) - Number(b.dataset.price || 999999));
      const grid = document.getElementById("productGrid");
      visible.forEach(card => grid.appendChild(card));
    }
    tabs.forEach(tab => tab.classList.toggle("active", tab.dataset.category === categoryParam || (categoryParam === "clothing" && tab.dataset.category === "all")));
    closeFilter();
  }
  document.getElementById("applyFilters")?.addEventListener("click", filterProducts);
  document.getElementById("clearFilters")?.addEventListener("click", () => {
    document.querySelectorAll(".colour-filter").forEach(x => x.checked = false);
    document.getElementById("availableOnly").checked = false;
    document.querySelector('input[name="sort"][value="recommended"]').checked = true;
    filterProducts();
  });
  filterProducts();
})();
