import express from 'express';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';


const app = express();
app.use(express.json({ limit: '1mb' }));
const port = Number(process.env.PORT || 3000);
const store = new Map();

const id = (prefix = 'id') => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
const validSlide = (slide) => slide && typeof slide.title === 'string' && typeof slide.layout === 'string' && Array.isArray(slide.bullets);
const validPresentation = (value) => value && typeof value.title === 'string' && Array.isArray(value.slides) && value.slides.every(validSlide);
const fallbackDeck = ({ topic, description, audience = 'your audience', slides = 6, tone = 'Professional' }) => {
  const base = [
    { layout: 'title', type: 'title', title: topic, subtitle: `A ${tone.toLowerCase()} perspective for ${audience}`, bullets: [] },
    { layout: 'content', type: 'content', title: 'The question behind the topic', subtitle: description, bullets: ['What is changing now', 'Why it matters to this audience', 'What becomes possible next'] },
    { layout: 'image-text', type: 'image', title: 'A useful way to see it', subtitle: 'The strongest ideas are easier to act on when they have a simple frame.', bullets: ['Start with the human tension', 'Make the invisible visible', 'Give the team a next move'] },
    { layout: 'content', type: 'content', title: 'Three signals worth watching', subtitle: 'Patterns become more useful when you name them plainly.', bullets: ['Momentum is building around the problem', 'Old assumptions are starting to loosen', 'Small experiments can create evidence'] },
    { layout: 'content', type: 'content', title: 'What this means for the room', subtitle: `A point of view designed for ${audience}.`, bullets: ['Align on the decision', 'Choose one constraint', 'Leave with a concrete next step'] },
    { layout: 'conclusion', type: 'conclusion', title: 'The next move is yours', subtitle: 'Make the idea easy to remember, then make it easy to act on.', bullets: [] }
  ];
  const chosen = base.slice(0, Number(slides));
  while (chosen.length < Number(slides)) chosen.push({ layout: 'content', type: 'content', title: 'A closer look', subtitle: 'Keep the story moving with one clear idea.', bullets: ['A useful observation', 'A decision to make', 'A next step to test'] });
  return { title: topic, category: 'Draft', theme: 'forest', editedAt: 'Just now', slides: chosen.map((slide) => ({ ...slide, id: id('slide') })) };
};

app.get('/api/presentations', (_req, res) => res.json({ presentations: [...store.values()] }));
app.post('/api/presentations', (req, res) => {
  if (!validPresentation(req.body)) return res.status(400).json({ error: 'A title and an array of valid slides are required.' });
  const presentation = { ...req.body, id: req.body.id || id('deck'), editedAt: 'Just now' }; store.set(presentation.id, presentation); return res.status(201).json(presentation);
});
app.put('/api/presentations/:id', (req, res) => {
  if (!validPresentation(req.body)) return res.status(400).json({ error: 'A title and an array of valid slides are required.' });
  if (!store.has(req.params.id)) return res.status(404).json({ error: 'Presentation not found.' });
  const presentation = { ...req.body, id: req.params.id, editedAt: 'Just now' }; store.set(req.params.id, presentation); return res.json(presentation);
});
app.delete('/api/presentations/:id', (req, res) => { if (!store.delete(req.params.id)) return res.status(404).json({ error: 'Presentation not found.' }); return res.status(204).end(); });
app.post('/api/presentations/generate', (req, res) => { const { topic, description } = req.body || {}; if (!topic?.trim() || !description?.trim()) return res.status(400).json({ error: 'Topic and description are required.' }); return res.json(fallbackDeck(req.body)); });
app.post('/api/ai/improve', (req, res) => { const text = String(req.body?.text || '').trim(); if (!text) return res.status(400).json({ error: 'Text is required.' }); return res.json({ text: text.replace(/^./, (character) => character.toUpperCase()).replace(/[.]?$/, '.') }); });
app.post('/api/ai/summarize', (req, res) => { const text = String(req.body?.text || '').trim(); if (!text) return res.status(400).json({ error: 'Text is required.' }); return res.json({ text: text.split(/[.!?]/).filter(Boolean).slice(0, 1).join('. ').trim() + '.' }); });
app.post('/api/ai/slide', (req, res) => res.json({ slide: fallbackDeck({ topic: req.body?.topic || 'A new idea', description: req.body?.description || 'A clear section to make the story easier to follow.', slides: 1 }).slides[0] }));

async function startLocalServer() {
  const { createServer: createViteServer } = await import('vite');

  // Keep the API server and Vite asset pipeline together, but use an explicit HTML fallback.
  // This prevents Vite from injecting /@vite/client when HMR is disabled in the managed Preview.
  const vite = await createViteServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  app.use(vite.middlewares);

  app.use(async (req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
    try {
      const template = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
      const html = await vite.transformIndexHtml(req.originalUrl, template);
      res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
    } catch (error) {
      vite.ssrFixStacktrace(error);
      next(error);
    }
  });

  app.listen(port, '0.0.0.0', () =>
    console.log(`SlideCraft server listening on ${port}`)
  );
}

if (!process.env.VERCEL) {
  startLocalServer();
}

export default app;
