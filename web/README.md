# Intelligent E-Diary web app

React + TypeScript client for the Phase 1 API. This phase is online-only; local storage is used for the auth token, while diary data is loaded from the API. Offline sync, IndexedDB, and AI behavior are not included yet.

## Requirements

- Node.js 20.19+ or 22.12+
- The FastAPI backend running at `http://localhost:8000`

## Install and run

From `web/`:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Set `VITE_API_URL` in `.env` to the API origin if it differs from `http://localhost:8000`. The backend must allow the web origin in its CORS configuration. Open the Vite URL printed in the terminal (usually `http://localhost:5173`).

## Build and test

```powershell
npm run build
npm test
npm run lint
```

`npm run build` writes the static site to `dist/`. `npm test` runs the Vitest and React Testing Library suite. `npm run test:watch` starts Vitest in watch mode. `npm run format` formats the source and project configuration.

## Deploy to cPanel

Build the app, then upload the contents of `dist/` to `public_html/`. The included `public/.htaccess` is copied into the build and rewrites React Router paths to `index.html`:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

For a subdirectory deployment, adjust `RewriteBase` and configure Vite's `base` option for that path. Set `VITE_API_URL` at build time to the deployed API origin, and allow the website origin in the backend's CORS settings.
