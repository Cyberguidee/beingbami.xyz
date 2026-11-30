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
briefForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = new FormData(briefForm);
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim();
  const type = String(data.get("type") || "").trim();
  const message = String(data.get("message") || "").trim();

  const subject = `Project brief from ${name || "the website"}`;
  const body = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Project type: ${type}`,
    "",
    message,
  ].join("\n");

  window.location.href = `mailto:ayobamiy11k@gmail.com?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(body)}`;
});
