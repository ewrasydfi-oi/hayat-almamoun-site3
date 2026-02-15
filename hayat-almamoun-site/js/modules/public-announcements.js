import { db } from "../../config/firebase.js";
import { collection, onSnapshot } from "../../config/firebase-sdk.js";

let initialized = false;
const LOCAL_ANN_KEY = "hayat_local_announcements";

function getLocalAnnouncements() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_ANN_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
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
  if (!media?.url) return null;

  const wrap = document.createElement("div");
  wrap.className = "media-item";
  wrap.appendChild(createAttachmentNode(media));
  return wrap;
}

function renderAnnouncements(root, docs) {
  root.innerHTML = "";

  docs.forEach((entry) => {
    const data = typeof entry.data === "function" ? entry.data() : entry;
    const card = document.createElement("div");
    card.className = "card";

    if (data.text) {
      const text = document.createElement("p");
      text.textContent = data.text;
      card.appendChild(text);
    }

    if (Array.isArray(data.media) && data.media.length) {
      const mediaGrid = document.createElement("div");
      mediaGrid.className = "media-grid";

      data.media.forEach((media) => {
        const node = createMediaNode(media);
        if (node) mediaGrid.appendChild(node);
      });

      card.appendChild(mediaGrid);
    }

    root.appendChild(card);
  });
}

function normalizeFirestoreDocs(snapshot) {
  return [...snapshot.docs]
    .map((entry) => {
      const data = entry.data() || {};
      return {
        text: data.text || "",
        media: Array.isArray(data.media) ? data.media : [],
        createdAtMs: (data.createdAt?.seconds || 0) * 1000
      };
    })
    .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
}

function mergeItems(firestoreItems) {
  return [...getLocalAnnouncements(), ...firestoreItems].sort(
    (a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0)
  );
}

export function mountPublicAnnouncements(rootId = "annPublic") {
  if (initialized) return;

  const root = document.getElementById(rootId);
  if (!root) return;

  initialized = true;
  root.innerHTML = "";

  const localItems = getLocalAnnouncements();
  if (localItems.length) {
    renderAnnouncements(root, localItems);
  }

  onSnapshot(
    collection(db, "announcements"),
    (snapshot) => {
      renderAnnouncements(root, mergeItems(normalizeFirestoreDocs(snapshot)));
    },
    () => {
      renderAnnouncements(root, getLocalAnnouncements());
    }
  );
}
