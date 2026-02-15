import { initAdminPage } from "./js/pages/admin.page.js";

if (!window.__HAYAT_ADMIN_BOOTSTRAPPED__) {
  window.__HAYAT_ADMIN_BOOTSTRAPPED__ = true;
  initAdminPage();
}
