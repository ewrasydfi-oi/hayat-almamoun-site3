import { auth } from "../../config/firebase.js";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "../../config/firebase-sdk.js";

let initialized = false;

export function initAdminAuth() {
  if (initialized) return;

  const loginBox = document.getElementById("loginBox");
  const panel = document.getElementById("panel");
  const emailEl = document.getElementById("email");
  const passEl = document.getElementById("password");
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const loginMsg = document.getElementById("loginMsg");

  if (!loginBox || !panel) return;

  initialized = true;

  onAuthStateChanged(auth, (user) => {
    if (user) {
      loginBox.classList.add("hidden");
      panel.classList.remove("hidden");
    } else {
      panel.classList.add("hidden");
      loginBox.classList.remove("hidden");
    }
  });

  loginBtn?.addEventListener("click", async () => {
    if (!emailEl || !passEl || !loginMsg) return;

    loginMsg.textContent = "";
    try {
      await signInWithEmailAndPassword(auth, emailEl.value.trim(), passEl.value);
    } catch (error) {
      const code = error?.code || "";
      if (code === "auth/unauthorized-domain") {
        loginMsg.textContent =
          "Login blocked: add your GitHub Pages domain to Firebase Authorized domains.";
        return;
      }
      loginMsg.textContent = `Login failed: ${error?.message || error}`;
    }
  });

  logoutBtn?.addEventListener("click", async () => {
    await signOut(auth);
  });
}
