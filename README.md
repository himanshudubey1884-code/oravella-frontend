# Oravella frontend

React 19, TanStack Start, Vite and Tailwind, with the private studio at `/admin`.

Run from the repository root with `npm run dev` to start the backend too. The frontend reads published content through the API and proxies browser `/api` requests to port 4000. Set `API_INTERNAL_URL` for production server-side requests.

`src/cms/definitions.json` contains original fallback assets and content identifiers; the backend has the seed copy at `backend/src/definitions.json`. Keep both definitions aligned when adding new editable fields in code. Admin changes live in MySQL, not these seed files.
