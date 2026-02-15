# GitHub Pages Deployment (Hayat Almamoun Site)

## 1) Push project to GitHub
- Create a repo (example: `hayat-almamoun-site`).
- Upload all project files to repo root.

## 2) Enable GitHub Pages
- Go to: `Settings` -> `Pages`
- `Source`: `Deploy from a branch`
- Branch: `main` (or `master`)
- Folder: `/ (root)`

## 3) Your site URL format
- Project pages URL:
`https://<github-username>.github.io/<repo-name>/`

Example:
`https://eng-m.github.io/hayat-almamoun-site/`

## 4) Firebase fix for Admin page login
- Open Firebase Console -> `Authentication` -> `Settings` -> `Authorized domains`
- Add:
`<github-username>.github.io`

Without this step, admin login fails on GitHub Pages with `auth/unauthorized-domain`.

## 5) Firestore / Storage rules
- Ensure your rules allow your required reads/writes for announcements and uploads.
- If uploads fail, admin fallback saves locally on device only.

## 6) After publish
- Wait 1-2 minutes.
- Hard refresh browser: `Ctrl + F5`.
- Test:
  - Home logo loads
  - `admin.html` opens
  - Admin login works
  - Publish announcement works
