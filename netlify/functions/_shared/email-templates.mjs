const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

const layout = (eyebrow, title, content, footer = "BORNTOFLEX · Born with a vision. Built with confidence.") => `<!doctype html><html><body style="margin:0;background:#f4f2ee;font-family:Arial,sans-serif;color:#171d2b"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 12px"><tr><td align="center"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#fff"><tr><td style="padding:34px 38px 18px;border-bottom:1px solid #ece9e3"><div style="font-family:Georgia,serif;font-size:25px;letter-spacing:2px;font-weight:bold">BORN<span style="color:#9a1730">TO</span>FLEX</div><div style="margin-top:20px;color:#927b57;font-size:10px;font-weight:bold;letter-spacing:2px">${escapeHtml(eyebrow)}</div><h1 style="font-family:Georgia,serif;font-size:32px;font-weight:normal;line-height:1.18;margin:9px 0 0">${escapeHtml(title)}</h1></td></tr><tr><td style="padding:28px 38px 34px;font-size:14px;line-height:1.7;color:#555">${content}</td></tr><tr><td style="padding:18px 38px;background:#171d2b;color:#d8d8d8;font-size:11px;line-height:1.6">${escapeHtml(footer)}<br><a href="https://www.instagram.com/borntoflexworld/" style="color:#fff">Instagram</a> · <a href="https://www.tiktok.com/@borntoflexworld" style="color:#fff">TikTok</a></td></tr></table></td></tr></table></body></html>`;

const button = (href, label) => `<p style="margin:24px 0"><a href="${escapeHtml(href)}" style="display:inline-block;background:#171d2b;color:#fff;text-decoration:none;padding:14px 20px;font-size:11px;font-weight:bold;letter-spacing:1px">${escapeHtml(label)}</a></p>`;
const paragraph = value => `<p style="margin:0 0 14px">${escapeHtml(value)}</p>`;
const row = (label, value) => `<tr><td style="padding:8px 0;border-bottom:1px solid #eee;color:#777">${escapeHtml(label)}</td><td align="right" style="padding:8px 0;border-bottom:1px solid #eee;color:#171d2b;font-weight:bold">${escapeHtml(value)}</td></tr>`;
const money = value => `€${Number(value || 0).toFixed(2)}`;

export function orderCustomerEmail(order, siteUrl) {
  const items = (order.items || []).map(item => `<tr><td style="padding:10px 0;border-bottom:1px solid #eee">${escapeHtml(item.name)}<br><span style="color:#777;font-size:12px">${escapeHtml(item.colour)} · ${escapeHtml(item.size)} · Qty ${Number(item.qty)}</span></td><td align="right" style="padding:10px 0;border-bottom:1px solid #eee;font-weight:bold">${money(Number(item.priceEur) * Number(item.qty))}</td></tr>`).join("");
  const body = `${paragraph(`Hello ${order.customer?.firstName || "there"},`)}${paragraph("Thank you for choosing BORNTOFLEX. Your payment has been confirmed and your order is now in our system.")}<p style="font-size:12px;color:#777;letter-spacing:1px">ORDER ${escapeHtml(order.orderNumber)}</p><table role="presentation" width="100%" cellspacing="0" style="border-collapse:collapse">${items}${row("Subtotal", money(order.subtotalEur))}${row("Processing fee", money(order.processingFeeEur))}${row("Total paid", money(order.totalEur))}</table>${button(`${siteUrl}/track.html?order=${encodeURIComponent(order.orderNumber)}`, "TRACK YOUR ORDER")}${paragraph("We will email you when your order status changes.")}`;
  return { subject: `Order ${order.orderNumber} confirmed · BORNTOFLEX`, html: layout("ORDER CONFIRMATION", "Your order is confirmed.", body) };
}

export function orderAdminEmail(order, siteUrl) {
  const customer = order.customer || {};
  const deliveryAddress = [customer.address, customer.houseNumber, customer.address2, customer.city, customer.region, customer.postalCode, customer.countryName || customer.country].filter(Boolean).join(", ");
  const items = (order.items || []).map(item => `<tr><td style="padding:10px 0;border-bottom:1px solid #eee">${escapeHtml(item.name)}<br><span style="color:#777;font-size:12px">${escapeHtml(item.colour)} · ${escapeHtml(item.size)} · Qty ${Number(item.qty)}</span></td><td align="right" style="padding:10px 0;border-bottom:1px solid #eee;font-weight:bold">${money(Number(item.priceEur) * Number(item.qty))}</td></tr>`).join("");
  const body = `${paragraph("A new paid order has been received.")}<p style="font-size:12px;color:#777;letter-spacing:1px">${escapeHtml(order.orderNumber)}</p><table role="presentation" width="100%" cellspacing="0">${row("Customer", `${customer.firstName || ""} ${customer.lastName || ""}`.trim())}${row("Email", customer.email)}${row("Phone", customer.phoneE164 || customer.phone)}${row("Country", customer.countryName || customer.country)}${row("Delivery address", deliveryAddress)}${row("Delivery note", customer.note || "—")}</table><h3 style="font-family:Georgia,serif;font-size:19px;font-weight:normal;margin:24px 0 8px">Items</h3><table role="presentation" width="100%" cellspacing="0" style="border-collapse:collapse">${items}${row("Subtotal", money(order.subtotalEur))}${row("Processing fee", money(order.processingFeeEur))}${row("Order total", money(order.totalEur))}${row("Paystack charge", `GH₵${Number(order.amountGhs || 0).toFixed(2)}`)}</table>${button(`${siteUrl}/admin.html`, "OPEN ADMIN DASHBOARD")}`;
  return { subject: `New paid order ${order.orderNumber}`, html: layout("NEW ORDER", "A new order just came in.", body) };
}

export function orderStatusEmail(order, siteUrl) {
  const statuses = {
    preparing: "Your order is being prepared.", ready: "Your order is ready for dispatch.",
    dispatched: "Your order has been dispatched.", delivered: "Your order has been delivered.",
    cancelled: "Your order has been cancelled. Please contact us if you need assistance.",
    processing: "Your order is being processed.", on_hold: "Your order is temporarily on hold. Our team will be in touch."
  };
  const statusText = statuses[order.status] || `Your order status is now ${order.status}.`;
  const body = `${paragraph(`Hello ${order.customer?.firstName || "there"},`)}${paragraph(statusText)}<p style="padding:15px;background:#f5f3ef"><strong>${escapeHtml(order.orderNumber)}</strong><br><span style="color:#777">Status: ${escapeHtml(String(order.status || "").replaceAll("_", " ").toUpperCase())}</span></p>${order.trackingNumber ? paragraph(`Tracking number: ${escapeHtml(order.trackingNumber)}`) : ""}${button(`${siteUrl}/track.html?order=${encodeURIComponent(order.orderNumber)}`, "VIEW ORDER STATUS")}`;
  return { subject: `Update on order ${order.orderNumber} · BORNTOFLEX`, html: layout("ORDER UPDATE", "Your order has a new update.", body) };
}

export function contactCustomerEmail(message) {
  const body = `${paragraph(`Hello ${message.name},`)}${paragraph("Thank you for reaching out to BORNTOFLEX. We have received your message and our team will get back to you as soon as possible.")}<p style="padding:16px;background:#f5f3ef"><strong>Your message</strong><br>${escapeHtml(message.message).replaceAll("\n", "<br>")}</p>${paragraph("Please keep this email for your records.")}`;
  return { subject: "We received your message · BORNTOFLEX", html: layout("CUSTOMER CARE", "Thank you for contacting us.", body) };
}

export function contactAdminEmail(message, siteUrl) {
  const body = `${paragraph("A new website contact message has been submitted.")}<table role="presentation" width="100%">${row("Name", message.name)}${row("Email", message.email)}${row("Subject", message.subject || "General enquiry")}</table><p style="white-space:pre-wrap;padding:16px;background:#f5f3ef">${escapeHtml(message.message)}</p>${button(`${siteUrl}/admin.html`, "OPEN ADMIN DASHBOARD")}`;
  return { subject: `Website enquiry: ${message.subject || "General enquiry"}`, html: layout("NEW MESSAGE", "A customer has sent a message.", body) };
}

export function welcomeSubscriberEmail(subscriber) {
  const body = `${paragraph(`Hello ${subscriber.firstName || "there"},`)}${paragraph("You're on the list. We'll send you considered updates about new collections, releases and stories from BORNTOFLEX.")}${paragraph("Thank you for being part of the journey.")}`;
  return { subject: "Welcome to BORNTOFLEX", html: layout("YOU'RE ON THE LIST", "Welcome to the BORNTOFLEX world.", body) };
}

export function subscriberAdminEmail(subscriber, siteUrl) {
  const body = `${paragraph("A new newsletter subscriber has joined the list.")}<table role="presentation" width="100%">${row("Email", subscriber.email)}${row("Name", subscriber.firstName || "Not provided")}</table>${button(`${siteUrl}/admin.html`, "OPEN ADMIN DASHBOARD")}`;
  return { subject: "New BORNTOFLEX newsletter subscriber", html: layout("NEWSLETTER", "A new subscriber joined.", body) };
}

export function lowStockEmail(product, siteUrl) {
  const body = `${paragraph("A product's inventory is running low.")}<table role="presentation" width="100%">${row("Product", product.name)}${row("Colour", product.colour)}${row("Remaining stock", product.stock)}</table>${button(`${siteUrl}/admin.html`, "MANAGE INVENTORY")}`;
  return { subject: `Low stock alert: ${product.name}`, html: layout("INVENTORY ALERT", "Stock is running low.", body) };
}
