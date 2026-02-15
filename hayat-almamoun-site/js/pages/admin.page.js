import { initLinks } from "../modules/init-links.js";
import { initAdminAuth } from "../modules/admin-auth.js";
import { initAdminCourses } from "../modules/admin-courses.js";
import { initAdminAnnouncements } from "../modules/admin-announcements.js";
import { initAdminTabs } from "../modules/admin-tabs.js";

let initialized = false;

export function initAdminPage() {
  if (initialized) return;
  initialized = true;

  initLinks();
  initAdminTabs();
  initAdminAuth();
  initAdminCourses();
  initAdminAnnouncements();
}
