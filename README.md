# VULN-LAB — Static Web Exploitation CTF

Browser-only interactive CTF simulator. No backend, database, Docker, or server-side execution required.

## Run locally
Open `index.html` in a browser, or use a static local server:
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000`.

## Deploy with GitHub Pages
1. Create a GitHub repository (for example `vuln-lab`).
2. Upload all files and folders from this project to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select branch `main`, folder `/ (root)`, then Save.
6. Wait for deployment and open the Pages URL shown by GitHub.

## Included missions
1. HTTP / HTML / Cookies
2. Source Code Inspection
3. SQL Injection (simulated)
4. XSS (pattern detection only; payload is never executed)
5. IDOR / Access Control
6. File Upload / Path Traversal (virtual filesystem only)
7. LFI / SSRF (local fixtures; no network requests)
8. SSTI / XXE (pattern simulation; no template engine or XML entity resolution)
9. JWT / API Security (toy claims only)
10. Advanced Exploitation (simulated chain)

## Important security limitations
This is a **learning simulator**, not a vulnerable server. All challenge logic runs in the player's browser. It does not perform real SQL queries, execute JavaScript payloads, read local files, make SSRF requests, parse external XML entities, or validate real JWT signatures.

Because the challenge flags and validation logic are shipped to the browser, a technically capable player can inspect the source and discover them. Progress is stored only in that browser's `localStorage`; there is no global leaderboard or cross-device account sync. Do not use this project to host real secrets or claim it provides server-side exploitation practice.

The Google Fonts import is optional. The site falls back to system fonts if unavailable.
