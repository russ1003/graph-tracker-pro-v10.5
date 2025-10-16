Graph Tracker Pro v10.5 - Components & Hooks Patch (from v10.4)

Included folders:
- src/components/   (full copy from v10.4)
- src/hooks/        (full copy from v10.4)
- src/context/      (if present in v10.4)
- src/utils/        (selected helpers: smartEngine, forecast, expenseTagger, computeFinance, analyticsEngine)
- public/sample.db.json (if present)

Instructions:
1. Backup your current project: `cp -r graph-tracker-pro-v10.5 graph-tracker-pro-v10.5-backup`
2. Unzip this patch into your project root so it merges into /src
   Example: unzip graph-tracker-pro-v10.5-components-patch.zip -d graph-tracker-pro-v10.5
3. Run `npm run dev` and check console for any remaining missing imports.
4. If any files conflict, prefer the v10.4 versions for components/hooks unless you intentionally modified them in v10.5.
