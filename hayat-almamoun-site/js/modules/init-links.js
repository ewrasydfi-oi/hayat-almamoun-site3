const CONTACT_LINKS = {
  whatsapp: "https://wa.me/9647712716724",
  instagram: "https://www.instagram.com/",
  telegram: "https://t.me/m_tyg1"
};

function bind(selector, href) {
  document.querySelectorAll(selector).forEach((el) => {
    if (!el.getAttribute("href") || el.getAttribute("href") === "#") {
      el.setAttribute("href", href);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    }
  });
}

export function initLinks() {
  bind("[data-whatsapp]", CONTACT_LINKS.whatsapp);
  bind("[data-instagram]", CONTACT_LINKS.instagram);
  bind("[data-telegram]", CONTACT_LINKS.telegram);
}
