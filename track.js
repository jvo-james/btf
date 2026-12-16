(() => {
  const form = document.getElementById("trackForm");
  const resultRoot = document.getElementById("trackResult");
  const feedback = document.getElementById("trackFeedback");
  const button = document.getElementById("trackSubmit");
  const t = key => window.BTFI18n?.t(key) || key;
  const money = value => `€${Number(value || 0).toFixed(2)}`;
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
  const formatDate = value => value ? new Intl.DateTimeFormat(window.BTFI18n?.getLanguage() === "nl" ? "nl-NL" : "en-GB", { dateStyle:"medium", timeStyle:"short" }).format(new Date(value)) : "—";
  const labelStatus = status => String(status || "").replaceAll("_", " ");
  const statusPayment = status => status === "paid" ? (window.BTFI18n?.getLanguage() === "nl" ? "Betaald" : "Paid") : labelStatus(status);

  function renderOrder(order) {
    const items = (order.items || []).map(item => `<div class="track-item"><img src="${escapeHtml(item.image || "images/brand-reference.jpeg")}" alt="${escapeHtml(item.name)}"><div><strong>${escapeHtml(item.name)}</strong><p>${escapeHtml(item.colour)} · ${escapeHtml(item.size)} · ${t("product.quantity")}: ${Number(item.qty || 1)}</p></div><strong>${Number(item.qty || 1)}×</strong></div>`).join("");
    const history = [...(order.statusHistory || [])].sort((a,b) => new Date(a.at || 0) - new Date(b.at || 0));
    const timeline = history.map((event, index) => `<div class="track-event ${index === history.length - 1 ? "latest" : ""}"><span class="track-event-dot"></span><div><strong>${escapeHtml(labelStatus(event.status))}</strong><small>${formatDate(event.at)}${event.note ? ` · ${escapeHtml(event.note)}` : ""}</small></div></div>`).join("");
    resultRoot.innerHTML = `<div class="track-result-head"><div><p class="section-kicker">${t("track.order") || "ORDER"}</p><h2>${escapeHtml(order.orderNumber)}</h2></div><span class="track-status-pill">${escapeHtml(labelStatus(order.status))}</span></div>
      <div class="track-meta"><div><small>${t("track.payment")}</small><strong>${escapeHtml(statusPayment(order.paymentStatus))}</strong></div><div><small>${t("track.ordered")}</small><strong>${formatDate(order.createdAt)}</strong></div><div><small>${t("track.country")}</small><strong>${escapeHtml(order.countryName || "—")}</strong></div></div>
      <h3>${t("track.items")}</h3>${items}<div class="track-total"><span>${t("track.total")}</span><strong>${money(order.totalEur)}</strong></div>
      ${order.trackingNumber ? `<p><strong>${t("track.tracking")}:</strong> ${escapeHtml(order.trackingNumber)}</p>` : `<p class="track-no-tracking">${t("track.noTracking")}</p>`}
      <h3>${t("track.status")}</h3><div class="track-timeline">${timeline || `<div class="track-event latest"><span class="track-event-dot"></span><div><strong>${escapeHtml(labelStatus(order.status))}</strong><small>${formatDate(order.createdAt)}</small></div></div>`}</div>
      <a href="track.html" class="track-again">${t("track.again")}</a>`;
    resultRoot.hidden = false;
  }

  const queryOrder = new URLSearchParams(location.search).get("order");
  if (queryOrder) document.getElementById("orderNumber").value = queryOrder;

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    feedback.hidden = true;
    resultRoot.hidden = true;
    const original = button.textContent;
    button.disabled = true;
    button.textContent = t("track.loading");
    try {
      const response = await fetch("/.netlify/functions/track-order", {
        method:"POST", headers:{"Content-Type":"application/json", Accept:"application/json"},
        body:JSON.stringify({ orderNumber:document.getElementById("orderNumber").value.trim().toUpperCase(), email:document.getElementById("trackingEmail").value.trim() })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) throw new Error(data.error || t("track.notFound"));
      renderOrder(data.order);
    } catch (error) {
      feedback.textContent = error.message || t("track.error");
      feedback.hidden = false;
    } finally {
      button.disabled = false;
      button.textContent = original;
    }
  });
})();
