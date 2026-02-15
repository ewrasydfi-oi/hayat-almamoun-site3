import { initLinks } from "./js/modules/init-links.js";
import { mountPublicCourses } from "./js/modules/public-courses.js";
import { mountPublicAnnouncements } from "./js/modules/public-announcements.js";
import { initReportForm } from "./js/modules/report-form.js";

if (!window.__HAYAT_APP_BOOTSTRAPPED__) {
  window.__HAYAT_APP_BOOTSTRAPPED__ = true;

  initLinks();
  mountPublicCourses();
  mountPublicAnnouncements();
  initReportForm();
}
