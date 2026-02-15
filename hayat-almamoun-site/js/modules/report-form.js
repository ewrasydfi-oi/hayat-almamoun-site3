let initialized = false;

function value(id) {
  return document.getElementById(id)?.value?.trim() || "";
}

export function initReportForm() {
  if (initialized) return;

  const sendBtn = document.getElementById("sendTelegram");
  if (!sendBtn) return;

  initialized = true;

  sendBtn.addEventListener("click", (event) => {
    event.preventDefault();

    const name = value("r_name");
    const uni = value("r_uni");
    const title = value("r_title");
    const pages = value("r_pages");
    const deadline = value("r_deadline");
    const details = value("r_details");

    const message = [
      "??? ????? ????",
      `?????: ${name}`,
      `???????/?????: ${uni}`,
      `???????: ${title}`,
      `??? ???????: ${pages}`,
      `???? ???????: ${deadline}`,
      `????????: ${details}`
    ].join("\n");

    const url = `https://t.me/m_tyg1?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  });
}
