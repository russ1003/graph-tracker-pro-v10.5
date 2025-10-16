Graph Tracker Pro v11.5 - Run instructions (local dev)

1. Install dependencies (use legacy-peer-deps if you have peer conflicts):
   npm install --legacy-peer-deps

   Required packages (make sure package.json includes):
   - react, react-dom
   - recharts
   - dayjs

   Example:
   npm i react react-dom recharts dayjs --save
   npm i -D @vitejs/plugin-react tailwindcss postcss autoprefixer vite

2. Start dev server:
   npm run dev

3. If tailwind is used, ensure src/index.css contains the @tailwind directives and tailwind.config.js has content paths.

4. If IndexedDB sessions are empty, demo data will show. Use developer console or the SmartEngineDebug panel to inspect computed outputs.

Notes:
- These files assume they are placed in /src and imported by App.jsx.
- If any import path is different, update the import accordingly.
