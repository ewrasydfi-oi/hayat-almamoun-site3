import { db, storage } from "../../config/firebase.js";
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  serverTimestamp,
  ref,
  uploadBytes,
  getDownloadURL
} from "../../config/firebase-sdk.js";

let initialized = false;
let publishAfterPick = false;
let latestFirestoreItems = [];

const LOCAL_ANN_KEY = "hayat_local_announcements";
const REQUEST_TIMEOUT_MS = 30000;
const STATUS_ID = "annStatusMsg";

function getLocalAnnouncements() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_ANN_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function setLocalAnnouncements(items) {
  localStorage.setItem(LOCAL_ANN_KEY, JSON.stringify(items));
}

function addLocalAnnouncement(data) {
  const items = getLocalAnnouncements();
  items.unshift({
    id: `local_${Date.now()}`,
    text: data.text || "",
    media: Array.isArray(data.media) ? data.media : [],
    createdAtMs: Date.now(),
    isLocal: true
  });
  setLocalAnnouncements(items);
}

function removeLocalAnnouncement(id) {
  const next = getLocalAnnouncements().filter((x) => x.id !== id);
  setLocalAnnouncements(next);
}

function withTimeout(promise, ms, message) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error(message)), ms);
    })
  ]);
}

function detectMediaType(mime = "") {
  return "file";
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("file-read-failed"));
    reader.readAsDataURL(file);
  });
}

async function buildLocalMedia(files) {
  const media = [];
  for (const file of files) {
    const url = await fileToDataUrl(file);
    media.push({
      url,
      type: detectMediaType(file.type || ""),
      name: file.name || "attachment",
      mime: file.type || "application/octet-stream",
      size: Number(file.size || 0)
    });
  }
  return media;
}

async function uploadMediaFiles(files) {
  const uploads = [];

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    const safeName = (file.name || "file").replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `announcements/${Date.now()}_${i}_${safeName}`;
    const fileRef = ref(storage, path);

    await uploadBytes(fileRef, file);
    const url = await getDownloadURL(fileRef);

    uploads.push({
      url,
      type: detectMediaType(file.type || ""),
      name: file.name || safeName,
      mime: file.type || "application/octet-stream",
      size: Number(file.size || 0)
    });
  }

  return uploads;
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
  const mime = media.mime || "file";
  meta.textContent = mime;

  wrap.appendChild(link);
  wrap.appendChild(meta);
  return wrap;
}

function createMediaPreview(mediaList) {
  if (!Array.isArray(mediaList) || !mediaList.length) return null;

  const grid = document.createElement("div");
  grid.className = "media-grid";

  mediaList.forEach((media) => {
    const wrap = document.createElement("div");
    wrap.className = "media-item";
    wrap.appendChild(createAttachmentNode(media));

    grid.appendChild(wrap);
  });

  return grid;
}

function normalizeFirestoreDocs(snap) {
  return [...snap.docs]
    .map((entry) => {
      const data = entry.data() || {};
      return {
        id: entry.id,
        text: data.text || "",
        media: Array.isArray(data.media) ? data.media : [],
        createdAtMs: (data.createdAt?.seconds || 0) * 1000,
        isLocal: false
      };
    })
    .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
}

function mergeAnnouncements(firestoreItems) {
  return [...getLocalAnnouncements(), ...firestoreItems].sort(
    (a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0)
  );
}

function renderAnnouncementList(annList, items) {
  annList.innerHTML = "";

  items.forEach((data) => {
    const item = document.createElement("div");
    item.className = "item";

    const content = document.createElement("div");
    const textNode = document.createElement("div");
    textNode.textContent = data.text || "";
    content.appendChild(textNode);

    const preview = createMediaPreview(data.media || []);
    if (preview) content.appendChild(preview);

    const delBtn = document.createElement("button");
    delBtn.className = "btn";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", async () => {
      if (data.isLocal) {
        removeLocalAnnouncement(data.id);
        renderAnnouncementList(annList, mergeAnnouncements(latestFirestoreItems));
        return;
      }
      await deleteDoc(doc(db, "announcements", data.id));
    });

    item.appendChild(content);
    item.appendChild(delBtn);
    annList.appendChild(item);
  });
}

function showStatus(message, type = "info") {
  let el = document.getElementById(STATUS_ID);
  if (!el) {
    const btn = document.getElementById("addAnnBtn");
    if (!btn) return;
    el = document.createElement("p");
    el.id = STATUS_ID;
    el.className = "muted wide";
    btn.insertAdjacentElement("afterend", el);
  }

  el.textContent = message || "";
  el.style.color = type === "error" ? "#ffb4b4" : "#aab4d6";
}

export function initAdminAnnouncements() {
  if (initialized) return;

  const annText = document.getElementById("annText");
  const annMediaFiles = document.getElementById("annMediaFiles");
  const addAnnBtn = document.getElementById("addAnnBtn");
  const annList = document.getElementById("annList");

  if (!addAnnBtn || !annList) return;

  initialized = true;
  window.__HAYAT_ANN_MODULE_READY__ = true;

  addAnnBtn.addEventListener("click", async () => {
    const text = annText?.value?.trim() || "";
    const files = Array.from(annMediaFiles?.files || []);

    if (!text && files.length === 0) {
      publishAfterPick = true;
      annMediaFiles?.click();
      showStatus("Add text or select at least one file.");
      return;
    }

    addAnnBtn.disabled = true;
    showStatus("Publishing...");

    try {
      let media = [];
      try {
        if (files.length) {
          media = await withTimeout(
            uploadMediaFiles(files),
            REQUEST_TIMEOUT_MS,
            "upload-timeout"
          );
        }
      } catch (uploadError) {
        const uploadMsg =
          uploadError?.code
            ? `${uploadError.code}: ${uploadError.message || ""}`
            : uploadError?.message || String(uploadError);
        const localMedia = await buildLocalMedia(files);
        addLocalAnnouncement({ text, media: localMedia });
        renderAnnouncementList(annList, mergeAnnouncements([]));
        if (annText) annText.value = "";
        if (annMediaFiles) annMediaFiles.value = "";
        showStatus(`Upload failed on Firebase, saved locally. Reason: ${uploadMsg}`, "error");
        return;
      }

      await withTimeout(
        addDoc(collection(db, "announcements"), {
          text,
          media,
          createdAt: serverTimestamp()
        }),
        REQUEST_TIMEOUT_MS,
        "publish-timeout"
      );

      if (annText) annText.value = "";
      if (annMediaFiles) annMediaFiles.value = "";
      showStatus("Published successfully.");
    } catch (error) {
      const publishMsg =
        error?.code ? `${error.code}: ${error.message || ""}` : error?.message || String(error);
      let localMedia = [];
      if (files.length) {
        localMedia = await buildLocalMedia(files);
      }
      addLocalAnnouncement({ text, media: localMedia });
      renderAnnouncementList(annList, mergeAnnouncements([]));
      if (annText) annText.value = "";
      if (annMediaFiles) annMediaFiles.value = "";
      showStatus(`Publish failed on Firebase, saved locally. Reason: ${publishMsg}`, "error");
    } finally {
      addAnnBtn.disabled = false;
    }
  });

  annMediaFiles?.addEventListener("change", () => {
    const files = Array.from(annMediaFiles.files || []);
    if (!files.length) return;
    publishAfterPick = false;
    showStatus(`Selected ${files.length} file(s). Press Publish.`);
  });

  onSnapshot(
    collection(db, "announcements"),
    (snap) => {
      latestFirestoreItems = normalizeFirestoreDocs(snap);
      renderAnnouncementList(annList, mergeAnnouncements(latestFirestoreItems));
    },
    () => {
      latestFirestoreItems = [];
      renderAnnouncementList(annList, getLocalAnnouncements());
    }
  );
}
