import "@fontsource-variable/outfit";
import "./styles.css";

const year = new Date().getFullYear();
document.querySelectorAll("[data-year]").forEach((node) => {
  node.textContent = String(year);
});

const header = document.querySelector(".site-header");
const setHeader = () => {
  header?.classList.toggle("scrolled", window.scrollY > 4);
};
setHeader();
window.addEventListener("scroll", setHeader, { passive: true });

const briefForm = document.querySelector("[data-brief-form]");

if (briefForm) {
  const status = briefForm.querySelector("[data-form-status]");
  const submitBtn = briefForm.querySelector("[data-brief-submit]");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const setFieldError = (name, message) => {
    const field = briefForm.querySelector(`[data-field="${name}"]`);
    const error = field?.querySelector(".field-error");
    const input = field?.querySelector("input, select, textarea");
    if (error) error.textContent = message;
    field?.classList.toggle("invalid", Boolean(message));
    input?.setAttribute("aria-invalid", message ? "true" : "false");
  };

  const clearStatus = () => {
    if (status) {
      status.textContent = "";
      status.className = "form-status";
    }
  };

  const sanitize = (value, max) =>
    String(value || "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .trim()
      .slice(0, max);

  briefForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearStatus();
    ["name", "email", "type", "message"].forEach((name) => setFieldError(name, ""));

    const data = new FormData(briefForm);
    const name = sanitize(data.get("name"), 80);
    const email = sanitize(data.get("email"), 120);
    const type = sanitize(data.get("type"), 60);
    const message = sanitize(data.get("message"), 2000);

    let valid = true;
    if (name.length < 2) {
      setFieldError("name", "Please enter your name.");
      valid = false;
    }
    if (!emailPattern.test(email)) {
      setFieldError("email", "Please enter a valid email address.");
      valid = false;
    }
    if (message.length < 20) {
      setFieldError("message", "Please add a bit more detail (at least 20 characters).");
      valid = false;
    }
    if (!valid) {
      if (status) {
        status.textContent = "Please fix the highlighted fields.";
        status.classList.add("is-error");
      }
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.add("is-sending");
    }
    if (status) {
      status.textContent = "Sending your brief...";
      status.classList.add("is-info");
    }

    fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, type, message }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || "Failed to send");
        if (status) {
          status.className = "form-status is-success";
          status.innerHTML = "<strong>Brief sent</strong>Your message has been delivered. I’ll get back to you soon.";
        }
        briefForm.reset();
      })
      .catch((err) => {
        if (status) {
          status.className = "form-status is-error";
          status.textContent = err?.message || "Could not send right now. Please email ayobamiy11k@gmail.com directly.";
        }
      })
      .finally(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.classList.remove("is-sending");
        }
      });
  });
}
