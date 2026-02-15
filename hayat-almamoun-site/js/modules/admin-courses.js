import { db } from "../../config/firebase.js";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  deleteDoc,
  doc,
  serverTimestamp
} from "../../config/firebase-sdk.js";

let initialized = false;

export function initAdminCourses() {
  if (initialized) return;

  const courseTitle = document.getElementById("courseTitle");
  const coursePrice = document.getElementById("coursePrice");
  const courseDesc = document.getElementById("courseDesc");
  const addCourseBtn = document.getElementById("addCourseBtn");
  const coursesList = document.getElementById("coursesList");

  if (!addCourseBtn || !coursesList) return;

  initialized = true;

  addCourseBtn.addEventListener("click", async () => {
    const title = courseTitle?.value?.trim() || "";
    const price = coursePrice?.value?.trim() || "";
    const description = courseDesc?.value?.trim() || "";

    if (!title || !price) {
      alert("???? ??? ?????? ??????/?????");
      return;
    }

    await addDoc(collection(db, "courses"), {
      title,
      price,
      description,
      createdAt: serverTimestamp()
    });

    if (courseTitle) courseTitle.value = "";
    if (coursePrice) coursePrice.value = "";
    if (courseDesc) courseDesc.value = "";
  });

  const coursesQ = query(collection(db, "courses"), orderBy("createdAt", "desc"));

  onSnapshot(coursesQ, (snap) => {
    coursesList.innerHTML = "";

    snap.forEach((entry) => {
      const data = entry.data();

      const item = document.createElement("div");
      item.className = "item";

      const content = document.createElement("div");

      const title = document.createElement("div");
      title.style.fontWeight = "700";
      title.textContent = data.title || "";

      const description = document.createElement("div");
      description.style.opacity = ".85";
      description.textContent = data.description || "";

      const price = document.createElement("div");
      price.style.opacity = ".85";
      price.textContent = data.price || "";

      const delBtn = document.createElement("button");
      delBtn.className = "btn";
      delBtn.textContent = "حذف";
      delBtn.addEventListener("click", async () => {
        await deleteDoc(doc(db, "courses", entry.id));
      });

      content.appendChild(title);
      content.appendChild(description);
      content.appendChild(price);
      item.appendChild(content);
      item.appendChild(delBtn);
      coursesList.appendChild(item);
    });
  });
}

