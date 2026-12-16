(() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const state = { auth:null, user:null, orders:[], transactions:[], products:[], messages:[], subscribers:[], analytics:{}, selectedOrders:new Set(), activeOrder:null, images:[], toastTimer:null };
  const formatMoney = value => `€${Number(value || 0).toFixed(2)}`;
  const formatGhs = value => `GH₵${Number(value || 0).toFixed(2)}`;
  const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const date = value => value ? new Intl.DateTimeFormat("en-GB", { dateStyle:"medium", timeStyle:"short" }).format(new Date(value)) : "—";
  const titleCase = value => String(value || "—").replaceAll("_", " ").replace(/\b\w/g, char => char.toUpperCase());
  const flag = code => String(code || "").toUpperCase().replace(/[A-Z]/g, char => String.fromCodePoint(char.charCodeAt(0) + 127397));
  const statusBadge = status => `<span class="status-badge ${esc(status)}">${esc(titleCase(status))}</span>`;

  function toast(message) {
    const root = $("#adminToast");
    root.textContent = message;
    root.classList.add("show");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => root.classList.remove("show"), 3500);
  }
  function showGlobalError(message) { const el = $("#adminGlobalError"); el.textContent = message; el.hidden = !message; }
  function setLoginError(message) { const el = $("#loginError"); el.textContent = message; el.hidden = !message; }

  async function adminRequest(action, payload = {}) {
    if (!state.auth?.currentUser) throw new Error("Please sign in again.");
    const token = await state.auth.currentUser.getIdToken();
    const response = await fetch("/.netlify/functions/admin-api", {
      method:"POST", headers:{"Content-Type":"application/json", Authorization:`Bearer ${token}`, Accept:"application/json"},
      body:JSON.stringify({ action, ...payload })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || `Admin request failed (${response.status}).`);
    return result;
  }

  function showApplication(user) {
    state.user = user;
    $("#adminLogin").hidden = true;
    $("#adminApp").hidden = false;
    $("#adminUserName").textContent = user.displayName || user.email || "Administrator";
    $("#adminUserEmail").textContent = user.email || "";
    $("#adminAvatar").textContent = (user.displayName || user.email || "A").charAt(0).toUpperCase();
  }

  async function loadAll() {
    showGlobalError("");
    try {
      const data = await adminRequest("overview");
      state.orders = data.orders || [];
      state.transactions = data.transactions || [];
      state.products = (data.products || []).filter(product => !product.archived);
      state.messages = data.messages || [];
      state.subscribers = data.subscribers || [];
      state.analytics = data.analytics || {};
      $("#navOrderCount").textContent = state.orders.filter(order => order.paymentStatus === "paid").length;
      $("#navMessageCount").textContent = state.messages.filter(message => !message.read).length;
      renderAll();
    } catch (error) {
      showGlobalError(error.message);
      if (/authori[sz]ed|session|sign in/i.test(error.message)) {
        await state.auth.signOut().catch(() => {});
      }
    }
  }

  function renderMetrics() {
    const a = state.analytics;
    const metrics = [
      ["PAID REVENUE · EUR", formatMoney(a.revenueEur), `${a.paidOrders || 0} paid orders`],
      ["TOTAL ORDERS", Number(a.totalOrders || 0).toLocaleString("en-GB"), `${a.pendingOrders || 0} awaiting payment`],
      ["AVERAGE ORDER VALUE", formatMoney(a.averageOrderValueEur), "Across paid orders"],
      ["TRANSACTIONS", Number(state.transactions.length).toLocaleString("en-GB"), "All recorded Paystack payments"]
    ];
    $("#metricCards").innerHTML = metrics.map(([label, value, hint]) => `<article class="metric-card"><small>${label}</small><strong>${value}</strong><span>${hint}</span></article>`).join("");
    const days = a.last30Days || [];
    const max = Math.max(1, ...days.map(item => Number(item.revenue || 0)));
    const bars = days.map((item, index) => `<div class="sales-bar" style="height:${Math.max(2, Number(item.revenue || 0) / max * 100)}%" title="${esc(item.date)} · ${formatMoney(item.revenue)}"><span>${index % 5 === 0 ? new Date(item.date).getUTCDate() : ""}</span></div>`).join("");
    $("#salesChart").innerHTML = bars || `<p class="admin-empty-note">Sales will appear here after the first confirmed payment.</p>`;
    const countries = a.topCountries || [];
    const countryMax = Math.max(1, ...countries.map(item => item.count));
    $("#countryStats").innerHTML = countries.length ? countries.map(item => `<div class="country-stat"><span>${esc(item.country)}</span><strong>${item.count}</strong><i><b style="width:${item.count / countryMax * 100}%"></b></i></div>`).join("") : `<p class="admin-empty-note">Country data will appear when orders arrive.</p>`;
  }

  function renderRecentOrders() {
    const latest = [...state.orders].sort((a,b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 6);
    $("#recentOrdersBody").innerHTML = latest.map(order => `<tr data-open-order="${esc(order.orderNumber)}"><td><a href="#" class="order-link">${esc(order.orderNumber)}</a></td><td>${esc(`${order.customer?.firstName || ""} ${order.customer?.lastName || ""}`.trim())}<br><small>${esc(order.customer?.email || "")}</small></td><td><span class="country-cell"><span class="country-flag">${flag(order.customer?.country)}</span>${esc(order.customer?.countryName || order.customer?.country || "—")}</span></td><td>${formatMoney(order.totalEur)}</td><td>${statusBadge(order.status)}</td><td>${date(order.createdAt)}</td></tr>`).join("") || `<tr><td colspan="6" class="table-empty">No orders have been received yet.</td></tr>`;
  }

  function filteredOrders() {
    const query = $("#orderSearch").value.trim().toLowerCase();
    const status = $("#orderStatusFilter").value;
    return [...state.orders].sort((a,b) => {
      const na = Number(String(a.orderNumber || a.id).split("-").pop());
      const nb = Number(String(b.orderNumber || b.id).split("-").pop());
      return na - nb || new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    }).filter(order => {
      const haystack = [order.orderNumber, order.customer?.firstName, order.customer?.lastName, order.customer?.email, order.customer?.countryName, order.customer?.country].join(" ").toLowerCase();
      return (!query || haystack.includes(query)) && (!status || order.status === status);
    });
  }

  function renderOrders() {
    const orders = filteredOrders();
    $("#orderListCount").textContent = `${orders.length} order${orders.length === 1 ? "" : "s"}`;
    $("#ordersEmpty").hidden = orders.length > 0;
    $("#ordersBody").innerHTML = orders.map(order => {
      const number = order.orderNumber || order.id;
      const items = (order.items || []).reduce((sum, item) => sum + Number(item.qty || 0), 0);
      return `<tr data-open-order="${esc(number)}"><td><input type="checkbox" class="order-select" data-order-select="${esc(number)}" ${state.selectedOrders.has(number) ? "checked" : ""} aria-label="Select ${esc(number)}"></td><td><a href="#" class="order-link">${esc(number)}</a></td><td><strong>${esc(`${order.customer?.firstName || ""} ${order.customer?.lastName || ""}`.trim())}</strong><br><small>${esc(order.customer?.email || "")}</small></td><td><span class="country-cell"><span class="country-flag">${flag(order.customer?.country)}</span>${esc(order.customer?.countryName || order.customer?.country || "—")}</span></td><td>${items} item${items === 1 ? "" : "s"}</td><td><strong>${formatMoney(order.totalEur)}</strong></td><td>${statusBadge(order.status)}</td><td>${statusBadge(order.paymentStatus)}</td><td>${date(order.createdAt)}</td></tr>`;
    }).join("");
    const selectAll = $("#selectAllOrders");
    selectAll.checked = orders.length > 0 && orders.every(order => state.selectedOrders.has(order.orderNumber || order.id));
    selectAll.indeterminate = orders.some(order => state.selectedOrders.has(order.orderNumber || order.id)) && !selectAll.checked;
  }

  function renderTransactions() {
    const query = $("#transactionSearch").value.trim().toLowerCase();
    const items = [...state.transactions].sort((a,b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).filter(tx => [tx.reference, tx.orderNumber, tx.customerName, tx.customerEmail, tx.country].join(" ").toLowerCase().includes(query));
    $("#transactionCount").textContent = `${items.length} transaction${items.length === 1 ? "" : "s"}`;
    $("#transactionsEmpty").hidden = items.length > 0;
    $("#transactionsBody").innerHTML = items.map(tx => `<tr><td>${date(tx.paidAt || tx.createdAt)}</td><td><a class="order-link" href="#" data-open-order="${esc(tx.orderNumber)}">${esc(tx.orderNumber)}</a></td><td>${esc(tx.customerName)}<br><small>${esc(tx.customerEmail)}</small></td><td><span class="country-cell"><span class="country-flag">${flag(tx.countryCode)}</span>${esc(tx.country || "—")}</span></td><td>${formatMoney(tx.amountEur)}</td><td>${formatGhs(tx.amountGhs)}</td><td>${esc(tx.channel || tx.gateway || "Paystack")}</td><td>${statusBadge(tx.paymentStatus)}</td><td><small>${esc(tx.reference)}</small></td></tr>`).join("");
  }

  function renderProducts() {
    const active = state.products.filter(product => product.available !== false && (!product.trackInventory || Number(product.stock || 0) > 0)).length;
    const low = state.products.filter(product => product.trackInventory && Number(product.stock || 0) > 0 && Number(product.stock) <= 5).length;
    const out = state.products.filter(product => product.available === false || (product.trackInventory && Number(product.stock || 0) <= 0)).length;
    $("#inventorySummary").innerHTML = `<span>${state.products.length} products total</span><span>${active} available</span><span>${low} low stock</span><span>${out} unavailable</span>`;
    $("#productsBody").innerHTML = state.products.map(product => {
      const image = product.images?.[0] || "images/brand-reference.jpeg";
      const isAvailable = product.available !== false && (!product.trackInventory || Number(product.stock || 0) > 0);
      const stock = product.trackInventory ? Number(product.stock || 0) : "Not tracked";
      return `<tr><td><div class="product-cell"><img src="${esc(image)}" alt=""><span><strong>${esc(product.shortName || product.name)}</strong><small>${esc(product.id)}</small></span></div></td><td>${esc(product.category)}</td><td>${esc(product.colour || "—")}</td><td><strong>${formatMoney(product.priceEur)}</strong></td><td>${stock}</td><td>${statusBadge(isAvailable ? "available" : "unavailable")}</td><td>${(product.images || []).length}</td><td><div class="admin-row-actions"><button data-edit-product="${esc(product.id)}">Edit</button><button class="danger" data-delete-product="${esc(product.id)}">Remove</button></div></td></tr>`;
    }).join("") || `<tr><td colspan="8" class="table-empty">No products yet. Add your first product.</td></tr>`;
  }

  function renderMessages() {
    const messages = [...state.messages].sort((a,b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    $("#messagesList").innerHTML = messages.map(message => `<article class="message-card ${message.read ? "" : "unread"}"><div><h4>${esc(message.subject || "General enquiry")}</h4><small>${esc(message.name)} · ${date(message.createdAt)}</small><br><small>${esc(message.email)}</small></div><p>${esc(message.message)}</p><div class="message-tools"><a href="mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${message.subject || "BORNTOFLEX enquiry"}`)}">Reply by email ↗</a><button data-mark-message="${esc(message.id)}" data-read="${!message.read}">${message.read ? "Mark unread" : "Mark as read"}</button><button data-delete-message="${esc(message.id)}">Delete</button></div></article>`).join("") || `<div class="table-empty">No customer messages yet.</div>`;
  }

  function renderSubscribers() {
    $("#subscriberCount").textContent = `${state.subscribers.length} subscriber${state.subscribers.length === 1 ? "" : "s"}`;
    $("#subscribersBody").innerHTML = state.subscribers.map(subscriber => `<tr><td><strong>${esc(subscriber.email)}</strong></td><td>${esc(subscriber.firstName || "—")}</td><td>${statusBadge(subscriber.status || "subscribed")}</td><td>${date(subscriber.createdAt)}</td></tr>`).join("") || `<tr><td colspan="4" class="table-empty">No subscribers yet.</td></tr>`;
  }

  function renderAll() { renderMetrics(); renderRecentOrders(); renderOrders(); renderTransactions(); renderProducts(); renderMessages(); renderSubscribers(); }

  function goSection(name) {
    $$(".admin-nav button[data-section]").forEach(button => button.classList.toggle("active", button.dataset.section === name));
    $$(".admin-section").forEach(section => section.classList.toggle("active", section.id === `section-${name}`));
    $("#sectionHeading").textContent = ({dashboard:"Overview",orders:"Orders",transactions:"Transactions",products:"Products & inventory",messages:"Customer messages",subscribers:"Newsletter subscribers"})[name] || "Overview";
  }

  function openOrder(orderNumber) {
    const order = state.orders.find(item => (item.orderNumber || item.id) === orderNumber);
    if (!order) { toast("The order could not be found in the latest data."); return; }
    state.activeOrder = order;
    $("#drawerOrderNumber").textContent = order.orderNumber || order.id;
    const customer = order.customer || {};
    const fullAddress = [customer.address, customer.houseNumber, customer.address2, customer.city, customer.region, customer.postalCode, customer.countryName || customer.country].filter(Boolean).join(", ");
    const items = (order.items || []).map(item => `<div class="order-item-detail"><img src="${esc(item.image || "images/brand-reference.jpeg")}" alt="${esc(item.name)}"><div><h4>${esc(item.name)}</h4><p>Colour: ${esc(item.colour || "—")} · Size: ${esc(item.size || "—")}</p><p>Quantity: ${Number(item.qty || 0)} · Unit price: ${formatMoney(item.priceEur)}</p><p>Product ID: ${esc(item.productId || "—")}</p></div><strong>${formatMoney(Number(item.priceEur || 0) * Number(item.qty || 0))}</strong></div>`).join("");
    const history = [...(order.statusHistory || [])].sort((a,b) => new Date(a.at || 0) - new Date(b.at || 0)).map(entry => `<div class="order-history-item"><i></i><div><strong>${esc(titleCase(entry.status))}</strong><small>${date(entry.at)}${entry.note ? ` · ${esc(entry.note)}` : ""}</small></div></div>`).join("");
    $("#orderDrawerContent").innerHTML = `
      <section class="drawer-section"><h3>Customer details</h3><div class="detail-grid">
        <div class="detail-field"><small>Full name</small><strong>${esc(`${customer.firstName || ""} ${customer.lastName || ""}`.trim() || "—")}</strong></div>
        <div class="detail-field"><small>Country</small><strong>${flag(customer.country)} ${esc(customer.countryName || customer.country || "—")}</strong></div>
        <div class="detail-field"><small>Email</small><a href="mailto:${esc(customer.email)}">${esc(customer.email || "—")}</a></div>
        <div class="detail-field"><small>Phone</small><a href="tel:${esc(customer.phoneE164 || customer.phone)}">${esc(customer.phoneE164 || customer.phone || "—")}</a></div>
        <div class="detail-field" style="grid-column:1/-1"><small>Full delivery address</small><strong>${esc(fullAddress || "Not provided")}</strong></div>
        <div class="detail-field" style="grid-column:1/-1"><small>Delivery note</small><strong>${esc(customer.note || "No delivery note")}</strong></div>
      </div></section>
      <section class="drawer-section"><h3>Items · ${(order.items || []).reduce((sum, item) => sum + Number(item.qty || 0), 0)} total</h3>${items || "No line items stored."}</section>
      <section class="drawer-section"><h3>Payment & totals</h3><div class="detail-grid">
        <div class="detail-field"><small>Payment status</small>${statusBadge(order.paymentStatus)}</div><div class="detail-field"><small>Order status</small>${statusBadge(order.status)}</div>
        <div class="detail-field"><small>Subtotal (EUR)</small><strong>${formatMoney(order.subtotalEur)}</strong></div><div class="detail-field"><small>Processing fee (EUR)</small><strong>${formatMoney(order.processingFeeEur)}</strong></div>
        <div class="detail-field"><small>Total (EUR)</small><strong>${formatMoney(order.totalEur)}</strong></div><div class="detail-field"><small>Paystack charge (GHS)</small><strong>${formatGhs(order.amountGhs)}</strong></div>
        <div class="detail-field"><small>EUR → GHS rate</small><strong>${Number(order.exchangeRateEurToGhs || 0).toFixed(4)}</strong></div><div class="detail-field"><small>Payment method</small><strong>${esc(order.paymentChannel || order.paymentGateway || "Paystack")}</strong></div>
        <div class="detail-field" style="grid-column:1/-1"><small>Payment reference</small><strong>${esc(order.paymentReference || "—")}</strong></div>
        <div class="detail-field"><small>Placed</small><strong>${date(order.createdAt)}</strong></div><div class="detail-field"><small>Paid at</small><strong>${date(order.paidAt)}</strong></div>
      </div></section>
      <section class="drawer-section"><h3>Status history</h3><div class="order-history">${history || "No status history recorded."}</div></section>`;
    $("#orderDrawerFooter").innerHTML = `<div class="status-editor"><label>Update order status<select id="drawerStatus"><option value="preparing">Preparing</option><option value="ready">Ready</option><option value="dispatched">Dispatched</option><option value="delivered">Delivered</option><option value="on_hold">On hold</option><option value="cancelled">Cancelled</option></select></label><label>Tracking number<input id="drawerTracking" value="${esc(order.trackingNumber || "")}" placeholder="Optional tracking code"></label><label style="grid-column:1/-1">Admin note<textarea id="drawerStatusNote" placeholder="Optional note recorded in the order history"></textarea></label><button class="admin-primary" id="saveOrderStatusButton">SAVE ORDER UPDATE</button></div>`;
    $("#drawerStatus").value = order.status === "payment_pending" ? "preparing" : order.status;
    $("#orderDrawer").classList.add("open");
    $("#orderDrawerBackdrop").classList.add("open");
    $("#orderDrawer").setAttribute("aria-hidden", "false");
  }

  function closeOrder() {
    $("#orderDrawer").classList.remove("open");
    $("#orderDrawerBackdrop").classList.remove("open");
    $("#orderDrawer").setAttribute("aria-hidden", "true");
  }

  function csvDownload(filename, rows) {
    if (!rows.length) { toast("There is no data to export."); return; }
    const columns = [...new Set(rows.flatMap(row => Object.keys(row)))];
    const csv = [columns, ...rows.map(row => columns.map(key => row[key] ?? ""))].map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type:"text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click(); URL.revokeObjectURL(url);
  }

  function openProductModal(product = null) {
    state.images = [...(product?.images || [])];
    $("#productModalTitle").textContent = product ? "Edit product" : "Add a product";
    $("#productId").value = product?.id || "";
    $("#productName").value = product?.name || "";
    $("#productShortName").value = product?.shortName || "";
    $("#productCategory").value = product?.category || "shirts";
    $("#productColour").value = product?.colour || "";
    $("#productPrice").value = product?.priceEur ?? "";
    $("#productStock").value = product?.stock ?? 0;
    $("#productDescription").value = product?.description || "";
    $("#productSizes").value = (product?.sizes || ["S","M","L","XL","XXL"]).join(", ");
    $("#productTrackInventory").checked = product?.trackInventory !== false;
    $("#productAvailable").checked = product?.available !== false;
    $("#productImageFiles").value = "";
    $("#productFormError").hidden = true;
    renderProductImages();
    $("#productModalBackdrop").classList.add("open");
  }
  function closeProductModal() { $("#productModalBackdrop").classList.remove("open"); }
  function renderProductImages() {
    $("#productImageList").innerHTML = state.images.map((url,index) => `<div class="product-image-thumb"><img src="${esc(url)}" alt="Product image ${index+1}"><button type="button" data-remove-image="${index}" aria-label="Remove image">×</button></div>`).join("");
  }

  async function uploadImages(files) {
    if (!files.length) return;
    const token = await state.auth.currentUser.getIdToken();
    for (const file of files) {
      if (!file.type.startsWith("image/")) throw new Error(`${file.name} is not an image file.`);
      if (file.size > 10 * 1024 * 1024) throw new Error(`${file.name} is larger than 10 MB. Please use a smaller image.`);
      const signResponse = await fetch("/.netlify/functions/cloudinary-signature", { method:"POST", headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"}, body:JSON.stringify({}) });
      const signature = await signResponse.json().catch(() => ({}));
      if (!signResponse.ok) throw new Error(signature.error || "Cloudinary upload is not configured.");
      const data = new FormData();
      data.append("file", file); data.append("api_key", signature.apiKey); data.append("timestamp", signature.timestamp); data.append("folder", signature.folder); data.append("signature", signature.signature);
      const uploadResponse = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloudName)}/image/upload`, { method:"POST", body:data });
      const uploaded = await uploadResponse.json().catch(() => ({}));
      if (!uploadResponse.ok || !uploaded.secure_url) throw new Error(uploaded.error?.message || "An image could not be uploaded to Cloudinary.");
      state.images.push(uploaded.secure_url);
      renderProductImages();
    }
  }

  $$(".admin-nav button[data-section]").forEach(button => button.addEventListener("click", () => goSection(button.dataset.section)));
  $$('[data-go-section]').forEach(button => button.addEventListener("click", () => goSection(button.dataset.goSection)));
  $("#refreshButton").addEventListener("click", loadAll);
  $("#orderSearch").addEventListener("input", renderOrders);
  $("#orderStatusFilter").addEventListener("change", renderOrders);
  $("#transactionSearch").addEventListener("input", renderTransactions);
  $("#selectAllOrders").addEventListener("change", event => {
    filteredOrders().forEach(order => {
      const number = order.orderNumber || order.id;
      if (event.target.checked) state.selectedOrders.add(number); else state.selectedOrders.delete(number);
    });
    renderOrders();
  });
  $("#ordersBody").addEventListener("click", event => {
    const check = event.target.closest("[data-order-select]");
    if (check) { const id = check.dataset.orderSelect; if (check.checked) state.selectedOrders.add(id); else state.selectedOrders.delete(id); renderOrders(); return; }
    const row = event.target.closest("[data-open-order]");
    if (row) { event.preventDefault(); openOrder(row.dataset.openOrder); }
  });
  $("#recentOrdersBody").addEventListener("click", event => {
    const row = event.target.closest("[data-open-order]"); if (row) { event.preventDefault(); openOrder(row.dataset.openOrder); }
  });
  $("#transactionsBody").addEventListener("click", event => {
    const link = event.target.closest("[data-open-order]"); if (link) { event.preventDefault(); openOrder(link.dataset.openOrder); }
  });
  $("#orderDrawerContent").addEventListener("click", event => { const link = event.target.closest("a"); if (link && link.getAttribute("href") === "#") event.preventDefault(); });
  $("#orderDrawerFooter").addEventListener("click", async event => {
    if (event.target.id !== "saveOrderStatusButton") return;
    const button = event.target; button.disabled = true; button.textContent = "SAVING…";
    try {
      await adminRequest("update-order-status", {
        orderNumber:state.activeOrder.orderNumber || state.activeOrder.id,
        status:$("#drawerStatus").value,
        trackingNumber:$("#drawerTracking").value.trim(),
        note:$("#drawerStatusNote").value.trim()
      });
      toast("Order status updated. The customer will receive an email notification.");
      closeOrder(); await loadAll();
    } catch (error) { toast(error.message); }
    finally { button.disabled = false; button.textContent = "SAVE ORDER UPDATE"; }
  });
  $$('[data-close-order]').forEach(button => button.addEventListener("click", closeOrder));
  $("#orderDrawerBackdrop").addEventListener("click", closeOrder);
  $("#bulkUpdateButton").addEventListener("click", async () => {
    const status = $("#bulkStatus").value;
    if (!state.selectedOrders.size) { toast("Select one or more orders first."); return; }
    if (!status) { toast("Choose a status to apply."); return; }
    const button = $("#bulkUpdateButton"); button.disabled = true;
    try {
      const result = await adminRequest("bulk-update-status", { orderNumbers:[...state.selectedOrders], status });
      state.selectedOrders.clear(); $("#bulkStatus").value = "";
      toast(`${result.updated} order(s) updated. Customer email notifications have been queued.`);
      await loadAll();
    } catch (error) { toast(error.message); }
    finally { button.disabled = false; }
  });
  $("#exportOrdersButton").addEventListener("click", () => csvDownload("borntoflex-orders.csv", state.orders.map(order => ({
    orderNumber:order.orderNumber, firstName:order.customer?.firstName, lastName:order.customer?.lastName, email:order.customer?.email, phone:order.customer?.phoneE164 || order.customer?.phone, country:order.customer?.countryName || order.customer?.country, address:[order.customer?.address,order.customer?.address2,order.customer?.city,order.customer?.region,order.customer?.postalCode].filter(Boolean).join(" "), itemCount:(order.items||[]).reduce((sum,item)=>sum+Number(item.qty||0),0), subtotalEur:order.subtotalEur, totalEur:order.totalEur, amountGhs:order.amountGhs, paymentStatus:order.paymentStatus, status:order.status, createdAt:order.createdAt
  }))));
  $("#exportTransactionsButton").addEventListener("click", () => csvDownload("borntoflex-transactions.csv", state.transactions.map(tx => ({ date:tx.createdAt, orderNumber:tx.orderNumber, customer:tx.customerName, email:tx.customerEmail, country:tx.country, amountEur:tx.amountEur, amountGhs:tx.amountGhs, currency:tx.currency, channel:tx.channel, status:tx.paymentStatus, reference:tx.reference }))));

  $("#addProductButton").addEventListener("click", () => openProductModal());
  $("#closeProductModal").addEventListener("click", closeProductModal);
  $("#cancelProductButton").addEventListener("click", closeProductModal);
  $("#productModalBackdrop").addEventListener("click", event => { if (event.target === $("#productModalBackdrop")) closeProductModal(); });
  $("#productsBody").addEventListener("click", async event => {
    const edit = event.target.closest("[data-edit-product]");
    if (edit) { const product = state.products.find(item => item.id === edit.dataset.editProduct); if (product) openProductModal(product); return; }
    const remove = event.target.closest("[data-delete-product]");
    if (remove) {
      const product = state.products.find(item => item.id === remove.dataset.deleteProduct);
      if (!product || !confirm(`Remove “${product.name}” from the storefront?`)) return;
      try { await adminRequest("delete-product", { id:product.id }); toast("Product removed from the storefront."); await loadAll(); }
      catch (error) { toast(error.message); }
    }
  });
  $("#productImageFiles").addEventListener("change", async event => {
    const files = [...event.target.files]; if (!files.length) return;
    const button = $(".upload-button");
    try { button.style.opacity = ".6"; await uploadImages(files); toast(`${files.length} image(s) uploaded.`); }
    catch (error) { $("#productFormError").textContent = error.message; $("#productFormError").hidden = false; }
    finally { button.style.opacity = "1"; event.target.value = ""; }
  });
  $("#productImageList").addEventListener("click", event => {
    const remove = event.target.closest("[data-remove-image]"); if (!remove) return;
    state.images.splice(Number(remove.dataset.removeImage), 1); renderProductImages();
  });
  $("#productForm").addEventListener("submit", async event => {
    event.preventDefault();
    const button = $("#saveProductButton"); const error = $("#productFormError");
    error.hidden = true; button.disabled = true; button.textContent = "SAVING…";
    const trackInventory = $("#productTrackInventory").checked;
    const product = {
      id:$("#productId").value.trim(), name:$("#productName").value.trim(), shortName:$("#productShortName").value.trim(),
      category:$("#productCategory").value, colour:$("#productColour").value.trim(), priceEur:Number($("#productPrice").value),
      stock:Number($("#productStock").value || 0), trackInventory, available:$("#productAvailable").checked,
      description:$("#productDescription").value.trim(), sizes:$("#productSizes").value.split(",").map(value => value.trim()).filter(Boolean), images:state.images
    };
    try {
      await adminRequest("save-product", { product });
      closeProductModal(); toast("Product saved. The storefront catalogue has been updated."); await loadAll();
    } catch (err) { error.textContent = err.message; error.hidden = false; }
    finally { button.disabled = false; button.textContent = "Save product"; }
  });

  $("#messagesList").addEventListener("click", async event => {
    const mark = event.target.closest("[data-mark-message]");
    const remove = event.target.closest("[data-delete-message]");
    try {
      if (mark) { await adminRequest("mark-message-read", { id:mark.dataset.markMessage, read:mark.dataset.read === "true" }); toast("Message updated."); }
      if (remove) { if (!confirm("Delete this customer message?")) return; await adminRequest("delete-message", { id:remove.dataset.deleteMessage }); toast("Message deleted."); }
      if (mark || remove) await loadAll();
    } catch (error) { toast(error.message); }
  });

  function showEmailVerification(email) {
    $("#adminLogin").hidden = false;
    $("#adminApp").hidden = true;
    $("#emailVerificationPanel").hidden = false;
    $("#emailVerificationText").textContent = `Firebase signed you in as ${email || "your account"}, but the email address is not verified yet. Send a verification email, open the link in your inbox, then return here and select “I HAVE VERIFIED — CHECK AGAIN”.`;
    setLoginError("");
  }

  async function handleSignedInUser(user) {
    await user.reload();
    const currentUser = state.auth.currentUser || user;
    if (!currentUser.emailVerified) {
      showEmailVerification(currentUser.email);
      return;
    }

    $("#emailVerificationPanel").hidden = true;
    const token = await currentUser.getIdToken(true);
    const response = await fetch("/.netlify/functions/admin-api", {
      method:"POST",
      headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},
      body:JSON.stringify({action:"overview"})
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = result.error || "This account is not authorised for administration.";
      throw new Error(response.status >= 500
        ? `Firebase sign-in succeeded, but the secure admin connection failed: ${detail}`
        : detail);
    }
    state.user = currentUser;
    showApplication(currentUser);
    state.orders = result.orders || [];
    state.transactions = result.transactions || [];
    state.products = (result.products || []).filter(p => !p.archived);
    state.messages = result.messages || [];
    state.subscribers = result.subscribers || [];
    state.analytics = result.analytics || {};
    $("#navOrderCount").textContent = state.orders.filter(order => order.paymentStatus === "paid").length;
    $("#navMessageCount").textContent = state.messages.filter(message => !message.read).length;
    renderAll();
  }

  async function bootstrap() {
    const loginButton = $("#loginButton");
    loginButton.disabled = true;
    loginButton.textContent = "CONNECTING TO FIREBASE…";
    setLoginError("");
    try {
      const configResponse = await fetch("/.netlify/functions/public-config", { headers:{Accept:"application/json"}, cache:"no-store" });
      if (!configResponse.ok) throw new Error(`Firebase configuration could not be loaded (HTTP ${configResponse.status}). Check the Netlify public-config function and redeploy.`);
      const config = await configResponse.json();
      if (!config.firebaseReady) throw new Error("Firebase web configuration is incomplete. Check FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID and FIREBASE_APP_ID in Netlify, then redeploy.");
      if (!window.firebase) throw new Error("The Firebase browser SDK did not load. Check your internet connection, browser extensions or network restrictions, then reload.");
      if (typeof firebase.auth !== "function" || typeof firebase.initializeApp !== "function") {
        throw new Error("The Firebase Authentication SDK did not load correctly. Refresh the page and check that firebase-auth-compat.js is accessible.");
      }
      const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(config.firebase);
      state.auth = firebase.auth(app);
      if (!state.auth) throw new Error("Firebase Authentication could not be initialized. Check the web app configuration in Firebase Console.");
      loginButton.disabled = false;
      loginButton.textContent = "SIGN IN TO ADMIN";
      state.auth.onAuthStateChanged(async user => {
        if (!user) {
          $("#adminLogin").hidden = false;
          $("#adminApp").hidden = true;
          $("#emailVerificationPanel").hidden = true;
          return;
        }
        try {
          await handleSignedInUser(user);
        } catch (error) {
          setLoginError(error.message);
          await state.auth.signOut().catch(() => {});
        }
      });
    } catch (error) {
      console.error("BORNTOFLEX Firebase initialization failed:", error);
      loginButton.disabled = true;
      loginButton.textContent = "FIREBASE UNAVAILABLE";
      setLoginError(error.message || "Firebase could not be initialized. Check the Netlify deployment logs.");
    }
  }

  $("#adminLoginForm").addEventListener("submit", async event => {
    event.preventDefault(); setLoginError("");
    const button = $("#loginButton"); button.disabled = true; button.textContent = "SIGNING IN…";
    try {
      if (!state.auth) throw new Error("Firebase is still connecting. Wait until the button says SIGN IN TO ADMIN, then try again.");
      await state.auth.signInWithEmailAndPassword($("#adminEmail").value.trim(), $("#adminPassword").value);
    } catch (error) {
      console.error("BORNTOFLEX admin sign-in failed:", error);
      const message = error.code === "auth/invalid-credential"
        ? "Email or password is incorrect."
        : error.code === "auth/api-key-not-valid"
          ? "Firebase rejected the web API key. Check FIREBASE_API_KEY in Netlify against Project settings → General → Your apps, then redeploy."
          : error.message || "Could not sign in.";
      setLoginError(message);
    } finally { button.disabled = !state.auth; button.textContent = state.auth ? "SIGN IN TO ADMIN" : "FIREBASE UNAVAILABLE"; }
  });
  $("#resendVerificationButton").addEventListener("click", async () => {
    const button = $("#resendVerificationButton");
    const user = state.auth?.currentUser;
    if (!user) { setLoginError("Please sign in with your administrator email and password first."); return; }
    button.disabled = true;
    try {
      await user.sendEmailVerification();
      $("#emailVerificationText").textContent = `A verification email has been sent to ${user.email}. Open the email and follow its verification link. Check your spam folder too. Then return here and select “I HAVE VERIFIED — CHECK AGAIN”.`;
    } catch (error) {
      setLoginError(error.code === "auth/too-many-requests"
        ? "Firebase has temporarily limited verification emails. Wait a little before trying again."
        : error.message || "Could not send the verification email.");
    } finally { button.disabled = false; }
  });

  $("#checkVerificationButton").addEventListener("click", async () => {
    const button = $("#checkVerificationButton");
    const user = state.auth?.currentUser;
    if (!user) { setLoginError("Your sign-in session has expired. Sign in again."); return; }
    button.disabled = true;
    try {
      await user.reload();
      const refreshedUser = state.auth.currentUser || user;
      if (!refreshedUser.emailVerified) {
        $("#emailVerificationText").textContent = `Firebase still reports ${refreshedUser.email} as unverified. Open the verification link in your inbox, then try again.`;
        return;
      }
      await handleSignedInUser(refreshedUser);
    } catch (error) {
      setLoginError(error.message || "Could not verify the account. Please try again.");
      await state.auth.signOut().catch(() => {});
    } finally { button.disabled = false; }
  });

  $("#signOutButton").addEventListener("click", async () => { await state.auth?.signOut(); closeOrder(); });
  bootstrap();
})();
