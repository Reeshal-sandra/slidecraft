const post = (path, payload) => fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(async (response) => { if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error || 'AI request failed'); return response.json(); });

export const aiService = {
  improve: (text) => post('/api/ai/improve', { text }),
  summarize: (text) => post('/api/ai/summarize', { text }),
  generateSlide: (payload) => post('/api/ai/slide', payload)
};
