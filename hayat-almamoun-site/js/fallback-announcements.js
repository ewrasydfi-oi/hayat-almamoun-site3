(() => {
  const KEY = "hayat_local_announcements";

  function readItems() {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeItems(items) {
    localStorage.setItem(KEY, JSON.stringify(items));
  }

  function detectMediaType(mime = "") {
    return "file";
  }

  function toDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("file-read-failed"));
      reader.readAsDataURL(file);
    });
  }

  async function normalizeFiles(files) {
    const media = [];
    for (const file of files) {
      const url = await toDataUrl(file);
      media.push({
        type: detectMediaType(file.type || ""),
        url,
        name: file.name || "attachment",
        mime: file.type || "application/octet-stream",
        size: Number(file.size || 0)
      });
    }
    return media;
  }

  function createAttachmentNode(media) {
    const wrap = document.createElement("div");
    wrap.className = "attachment";

    const link = document.createElement("a");
    link.href = media.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.download = media.name || "attachment";
    link.className = "attachment-link";
    link.textContent = media.name || "Open attachment";

    const meta = document.createElement("div");
    meta.className = "attachment-meta";
    meta.textContent = media.mime || "file";

    wrap.appendChild(link);
    wrap.appendChild(meta);
    return wrap;
  }

  function createMediaNode(media) {
    if (!media || !media.url) return null;
    const wrap = document.createElement("div");
    wrap.className = "media-item";
    wrap.appendChild(createAttachmentNode(media));
    return wrap;
  }

  function renderCards(root, items) {
    root.innerHTML = "";

    items.forEach((item) => {
      const card = document.createElement("div");
      card.className = root.id === "annList" ? "item" : "card";

      const content = document.createElement("div");
      if (item.text) {
        const p = document.createElement("p");
        p.textContent = item.text;
        content.appendChild(p);
      }

      if (Array.isArray(item.media) && item.media.length) {
        const mediaGrid = document.createElement("div");
        mediaGrid.className = "media-grid";
        item.media.forEach((m) => {
          const node = createMediaNode(m);
          if (node) mediaGrid.appendChild(node);
        });
        content.appendChild(mediaGrid);
      }

      if (root.id === "annList") {
        const delBtn = document.createElement("button");
        delBtn.className = "btn";
        delBtn.textContent = "Delete";
        delBtn.addEventListener("click", () => {
          const next = readItems().filter((x) => x.id !== item.id);
          writeItems(next);
          renderCards(root, next);
        });
        card.appendChild(content);
        card.appendChild(delBtn);
      } else {
        card.appendChild(content);
      }

      root.appendChild(card);
    });
  }

  function attachAdminFallback() {
    const btn = document.getElementById("addAnnBtn");
    const textEl = document.getElementById("annText");
    const fileEl = document.getElementById("annMediaFiles");
    const listEl = document.getElementById("annList");
    if (!btn || !listEl) return;

    const status = document.createElement("p");
    status.className = "muted";
    status.textContent = "Local fallback active";
    btn.insertAdjacentElement("afterend", status);

    renderCards(listEl, readItems());

    btn.addEventListener("click", async () => {
      const text = (textEl?.value || "").trim();
      const files = Array.from(fileEl?.files || []);

      if (!text && files.length === 0) {
        if (fileEl) fileEl.click();
        return;
      }

      btn.disabled = true;
      try {
        const media = await normalizeFiles(files);
        const items = readItems();
        items.unshift({
          id: `local_${Date.now()}`,
          text,
          media,
          createdAtMs: Date.now()
        });
        writeItems(items);

        if (textEl) textEl.value = "";
        if (fileEl) fileEl.value = "";

        renderCards(listEl, items);
      } finally {
        btn.disabled = false;
      }
    });
  }

  function bootFallbackIfNeeded() {
    if (window.__HAYAT_ANN_MODULE_READY__) return;

    const adminList = document.getElementById("annList");
    if (adminList) {
      attachAdminFallback();
    }

    const publicRoot = document.getElementById("annPublic");
    if (publicRoot) {
      renderCards(
        publicRoot,
        readItems().sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0))
      );
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      setTimeout(bootFallbackIfNeeded, 1200);
    });
  } else {
    setTimeout(bootFallbackIfNeeded, 1200);
  }
})();
