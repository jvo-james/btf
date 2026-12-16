(() => {
  const params = new URLSearchParams(location.search);
  const reference = params.get("reference") || params.get("trxref") || "";
  const spinner = document.getElementById("confirmationSpinner");
  const kicker = document.getElementById("confirmationKicker");
  const title = document.getElementById("confirmationTitle");
  const body = document.getElementById("confirmationBody");
  const details = document.getElementById("confirmationDetails");
  const actions = document.getElementById("confirmationActions");
  const trackLink = document.getElementById("confirmationTrack");
  const retry = document.getElementById("confirmationRetry");
  const t = key => window.BTFI18n?.t(key) || key;
  const money = value => `€${Number(value || 0).toFixed(2)}`;
  let pending = false;

  function showFailure(message) {
    pending = true;
    spinner.className = "confirmation-spinner failed";
    kicker.textContent = t("confirmation.failed");
    title.textContent = t("confirmation.failedTitle");
    body.textContent = message || t("confirmation.failedBody");
    details.hidden = true;
    actions.hidden = true;
    retry.hidden = false;
  }

  async function verify() {
    if (!reference) { showFailure(t("confirmation.failedBody")); return; }
    retry.disabled = true;
    retry.textContent = t("confirmation.checkingTitle");
    spinner.className = "confirmation-spinner";
    kicker.textContent = t("confirmation.checking");
    title.textContent = t("confirmation.checkingTitle");
    body.textContent = t("confirmation.checkingBody");
    try {
      const response = await fetch("/.netlify/functions/verify-payment", {
        method:"POST", headers:{"Content-Type":"application/json", Accept:"application/json"},
        body:JSON.stringify({ reference })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) throw new Error(result.error || t("confirmation.failedBody"));
      pending = false;
      spinner.className = "confirmation-spinner done";
      kicker.textContent = t("confirmation.success");
      title.textContent = t("confirmation.successTitle");
      body.textContent = `${t("confirmation.successBody")} ${t("confirmation.email")}`;
      details.innerHTML = `<div><span>${t("confirmation.order")}</span><strong>${result.orderNumber}</strong></div><div><span>${t("confirmation.total")}</span><strong>${money(result.totalEur)}</strong></div>`;
      details.hidden = false;
      trackLink.href = `track.html?order=${encodeURIComponent(result.orderNumber)}`;
      actions.hidden = false;
      retry.hidden = true;
      try {
        localStorage.removeItem("btf-bag");
        localStorage.removeItem("btf-pending-order");
        sessionStorage.removeItem("btf-pending-payment");
      } catch (_) {}
      window.BTF?.saveBag([]);
    } catch (error) {
      showFailure(error.message);
    } finally {
      retry.disabled = false;
      retry.textContent = t("confirmation.retry");
    }
  }

  retry.addEventListener("click", verify);
  verify();
})();
