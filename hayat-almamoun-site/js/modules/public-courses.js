import { db } from "../../config/firebase.js";
import { collection, getDocs } from "../../config/firebase-sdk.js";

let initialized = false;

export async function mountPublicCourses(rootId = "coursesGrid") {
  if (initialized) return;

  const root = document.getElementById(rootId);
  if (!root) return;

  initialized = true;
  root.innerHTML = "";

  try {
    const snapshot = await getDocs(collection(db, "courses"));

    snapshot.forEach((entry) => {
      const data = entry.data();

      const card = document.createElement("div");
      card.className = "card";

      const title = document.createElement("h3");
      title.textContent = data.title || "";

      const description = document.createElement("p");
      description.textContent = data.description || "";

      const price = document.createElement("p");
      price.textContent = `السعر: ${data.price || ""}`;

      const button = document.createElement("a");
      button.className = "btn primary";
      const courseTitleText = data.title || "";
      const message = `\u0645\u0631\u062D\u0628\u0627\u060C \u0623\u0631\u064A\u062F \u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u0628\u062F\u0648\u0631\u0629: ${courseTitleText}`;
      button.href = `https://wa.me/9647712716724?text=${encodeURIComponent(message)}`;
      button.target = "_blank";
      button.rel = "noopener noreferrer";
      button.textContent = "\u062A\u0633\u062C\u064A\u0644";

      card.appendChild(title);
      card.appendChild(description);
      card.appendChild(price);
      card.appendChild(button);
      root.appendChild(card);
    });
  } catch (error) {
    console.error("Failed to load courses:", error);
  }
}
