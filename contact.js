(() => {
  const form = document.getElementById("contactForm");
  if (!form) return;
  const feedback = document.getElementById("contactFeedback");
  const button = document.getElementById("contactSubmit");
  const language = () => window.BTFI18n?.getLanguage() || "en";
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    feedback.hidden = true;
    feedback.classList.remove("error");
    const original = button.textContent;
    button.disabled = true;
    button.textContent = language() === "nl" ? "VERZENDEN…" : "SENDING…";
    try {
      const response = await fetch("/.netlify/functions/contact", {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: document.getElementById("contactName").value,
          email: document.getElementById("contactEmail").value,
          subject: document.getElementById("contactSubject").value,
          message: document.getElementById("contactMessage").value,
          companyWebsite: form.elements.companyWebsite.value
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Message could not be sent.");
      feedback.textContent = window.BTFI18n?.t("contact.success") || "Thank you. Your message has been sent.";
      form.reset();
    } catch (error) {
      feedback.textContent = error.message || window.BTFI18n?.t("contact.error") || "We could not send your message.";
      feedback.classList.add("error");
    } finally {
      feedback.hidden = false;
      button.disabled = false;
      button.textContent = original;
    }
  });
})();
