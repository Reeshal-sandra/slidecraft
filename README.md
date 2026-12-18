# SlideCraft

SlideCraft is an editorial AI presentation workspace. The app includes a marketing landing page, dashboard, generator, six templates, a responsive three-pane editor, LocalStorage persistence, AI-assisted editing actions, and PowerPoint export with PptxGenJS.

## Run locally

```bash
pnpm install
pnpm dev
```

The app runs at `http://localhost:3000`. The client uses LocalStorage for a fast first-run experience. The same project includes REST handlers in `server.mjs` for presentations and AI actions, exposed under `/api`.

## AI configuration

The included endpoints use a meaningful local fallback so the application works without credentials. To connect a provider, keep the provider key server-side in `.env.local` (never in `src/` or browser code) and replace the fallback implementation inside `POST /api/presentations/generate` and the `/api/ai/*` handlers with the provider SDK call. Validate the provider response against the slide shape before returning it to the browser.

## API surface

`GET /api/presentations` lists server-side presentations. `POST /api/presentations` creates one, `PUT /api/presentations/:id` updates one, and `DELETE /api/presentations/:id` removes one. `POST /api/presentations/generate` creates structured slide content from topic, description, audience, slide count, tone, and language. `POST /api/ai/improve`, `/api/ai/summarize`, and `/api/ai/slide` support editor actions.

## Build and deploy

```bash
pnpm build
```

For Vercel, import the repository, use `pnpm install` for install, `pnpm build` for build, and deploy the generated Vite output with a Node-compatible server configuration if the `/api` handlers are needed. Add any provider key as a Vercel environment variable, not in source control.

## GitHub

```bash
git init
git add .
git commit -m "Build SlideCraft presentation studio"
git branch -M main
git remote add origin https://github.com/YOUR-ACCOUNT/slidecraft.git
git push -u origin main
```
