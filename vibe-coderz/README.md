# Vibecoderzz

The studio website, www.vibecoderzz.com. Next.js 16, React 19, TypeScript. Hosted on Vercel; this folder is the project root.

```sh
npm install
npm run dev      # http://localhost:3000
npm run build && npm run start
```

## Where things are

- `src/app` — pages and routes.
- `src/components/ticket` — the site itself: hero, work, project view, loader, logo (`helmet.ts`, `Mark.tsx`).
- `src/components/studio` — the AI receptionist call button and voice widget.
- `src/components/studio-admin` — the private `/studio-admin` dashboard.
- `src/data/portfolio.ts` — every project. Set `hidden: true` to take one off the site without deleting it.
- `src/data/films.ts` — which films also have a smaller AV1 copy.
- `public/work` — project films, posters, screenshots and logos.
- `public/brand` — the logo kit. Rebuild it with `node scripts/build-brand.mjs`.
- `voice-agent` — the Python voice server (runs on AWS, not Vercel). See its README.

## Media

Films in `public/work/media` are H.264; heavy ones also have an AV1 copy in `media/av1`. Files under `/work`, `/audio` and `/fonts` are cached by browsers for a week, so give a changed file a new name.

## Tests

```sh
npm run lint
node --test tests/*.mjs
```
