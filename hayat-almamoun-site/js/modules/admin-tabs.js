let initialized = false;

export function initAdminTabs() {
  if (initialized) return;

  const tabs = Array.from(document.querySelectorAll(".tab"));
  if (!tabs.length) return;

  initialized = true;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = tab.getAttribute("data-tab");
      if (!targetId) return;

      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      document.querySelectorAll(".tab-content").forEach((pane) => {
        pane.classList.add("hidden");
      });

      const target = document.getElementById(targetId);
      target?.classList.remove("hidden");
    });
  });
}
