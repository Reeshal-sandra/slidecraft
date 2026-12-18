import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AlignCenter, AlignLeft, ArrowLeft, ArrowRight, ArrowUp, ArrowDown, BarChart3,
  BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, Copy, Download, Edit3,
  FilePlus2, Filter, FolderOpen, Grid2X2, Image as ImageIcon, LayoutTemplate,
  Lightbulb, List, Menu, MoreHorizontal, Plus, Presentation, Redo2, Search, Send,
  Settings2, Sparkles, SquarePen, Trash2, Wand2, X, Zap
} from 'lucide-react';

const STORAGE_KEY = 'slidecraft-presentations-v1';
const THEME_COLORS = { forest: '#254D3A', terracotta: '#C66B4E', charcoal: '#292D2A', sage: '#A9B8A2' };

const templateCatalog = [
  { id: 'business', name: 'Business Proposal', category: 'Strategy', description: 'A decisive narrative for earning alignment and investment.', accent: '#254D3A', slides: ['The opportunity', 'The approach', 'The upside', 'The ask'] },
  { id: 'academic', name: 'Academic Presentation', category: 'Research', description: 'A clear route from question to findings to next steps.', accent: '#7B6E5D', slides: ['Research question', 'Methodology', 'Findings', 'Discussion'] },
  { id: 'marketing', name: 'Marketing Strategy', category: 'Growth', description: 'Turn audience insight into a focused go-to-market story.', accent: '#C66B4E', slides: ['Market context', 'Audience tension', 'Campaign idea', 'Success metrics'] },
  { id: 'project', name: 'Project Report', category: 'Operations', description: 'Bring the team up to speed with clarity and momentum.', accent: '#3D6B5A', slides: ['Project pulse', 'What shipped', 'What changed', 'Next chapter'] },
  { id: 'technology', name: 'Technology Overview', category: 'Product', description: 'Make a complex system feel legible and relevant.', accent: '#546A6A', slides: ['The system', 'How it works', 'Trade-offs', 'The horizon'] },
  { id: 'portfolio', name: 'Personal Portfolio', category: 'Personal', description: 'A quiet, confident showcase of your point of view.', accent: '#9C745C', slides: ['Selected work', 'How I think', 'A closer look', 'Let’s work together'] }
];

const starterPresentations = [
  { id: 'seed-1', title: 'The Future of Thoughtful Work', category: 'Personal', editedAt: 'Today, 9:42 AM', theme: 'forest', slides: [
    { id: 's1', type: 'title', layout: 'title', title: 'The Future of Thoughtful Work', subtitle: 'A field guide to focus, craft, and better collaboration', bullets: [], notes: 'Opening frame' },
    { id: 's2', type: 'content', layout: 'content', title: 'The signal is getting harder to hear', subtitle: 'In a noisy workday, attention becomes a design decision.', bullets: ['Context switching is now the default', 'Quality needs room to compound', 'Teams need fewer, better rituals'], notes: '' },
    { id: 's3', type: 'image', layout: 'image-text', title: 'Make space for the good work', subtitle: 'Design the conditions before you optimize the output.', bullets: ['Protect deep work', 'Write down decisions', 'Make progress visible'], notes: '' },
    { id: 's4', type: 'conclusion', layout: 'conclusion', title: 'Make the room remember', subtitle: 'A clear point of view is still the most useful tool in the room.', bullets: [], notes: 'End with a pause' }
  ] }
];

const PresentationContext = createContext(null);

function usePresentations() { return useContext(PresentationContext); }

function makeId(prefix = 'id') { return `${prefix}-${Math.random().toString(36).slice(2, 9)}`; }

function PresentationProvider({ children }) {
  const [presentations, setPresentations] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || starterPresentations; } catch { return starterPresentations; }
  });

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(presentations)); }, [presentations]);

  const savePresentation = (presentation) => {
    const updated = { ...presentation, editedAt: 'Just now' };
    setPresentations((items) => items.some((item) => item.id === presentation.id) ? items.map((item) => item.id === presentation.id ? updated : item) : [updated, ...items]);
    return updated;
  };
  const removePresentation = (id) => setPresentations((items) => items.filter((item) => item.id !== id));
  const duplicatePresentation = (id) => {
    const original = presentations.find((item) => item.id === id);
    if (!original) return null;
    const copy = { ...original, id: makeId('deck'), title: `${original.title} copy`, editedAt: 'Just now', slides: original.slides.map((slide) => ({ ...slide, id: makeId('slide') })) };
    setPresentations((items) => [copy, ...items]);
    return copy;
  };
  const createPresentation = (data) => {
    const created = { id: makeId('deck'), title: data.title || 'Untitled presentation', category: data.category || 'Draft', editedAt: 'Just now', theme: data.theme || 'forest', slides: data.slides || [] };
    setPresentations((items) => [created, ...items]);
    return created;
  };
  return <PresentationContext.Provider value={{ presentations, savePresentation, removePresentation, duplicatePresentation, createPresentation }}>{children}</PresentationContext.Provider>;
}

function App() {
  return <PresentationProvider><AppRouter /></PresentationProvider>;
}

function AppRouter() {
  const [route, setRoute] = useState(() => window.location.pathname || '/');
  const [selectedId, setSelectedId] = useState(() => new URLSearchParams(window.location.search).get('id'));
  useEffect(() => {
    const onPop = () => { setRoute(window.location.pathname); setSelectedId(new URLSearchParams(window.location.search).get('id')); };
    window.addEventListener('popstate', onPop); return () => window.removeEventListener('popstate', onPop);
  }, []);
  const navigate = (next, id) => { const url = id ? `${next}?id=${id}` : next; window.history.pushState({}, '', url); setRoute(next); setSelectedId(id || null); window.scrollTo(0, 0); };
  if (route.startsWith('/editor')) return <EditorPage id={selectedId} navigate={navigate} />;
  if (route === '/dashboard') return <DashboardPage navigate={navigate} />;
  if (route === '/generate') return <GeneratorPage navigate={navigate} />;
  if (route === '/templates') return <TemplatesPage navigate={navigate} />;
  return <LandingPage navigate={navigate} />;
}

function Logo({ inverse = false }) { return <div className={`logo ${inverse ? 'logo-inverse' : ''}`} onClick={() => window.history.pushState({}, '', '/') }><span className="logo-mark" />SlideCraft</div>; }

function Button({ children, variant = 'primary', icon: Icon, onClick, className = '', type = 'button' }) {
  return <button type={type} className={`btn btn-${variant} ${className}`} onClick={onClick}>{Icon && <Icon size={16} strokeWidth={1.8} />}{children}</button>;
}

function Tag({ children }) { return <span className="tag">{children}</span>; }

function SiteNav({ navigate, dark = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return <nav className={`site-nav ${dark ? 'site-nav-dark' : ''}`}>
    <Logo inverse={dark} />
    <div className={`nav-links ${menuOpen ? 'nav-links-open' : ''}`}>
      <button onClick={() => navigate('/templates')}>Templates</button>
      <button onClick={() => navigate('/dashboard')}>Workspace</button>
      <button onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>How it works</button>
    </div>
    <div className="nav-actions"><button className="nav-login" onClick={() => navigate('/dashboard')}>Sign in</button><Button variant="small" onClick={() => navigate('/generate')}>Start creating <ArrowRight size={14} /></Button></div>
    <button className="mobile-menu" onClick={() => setMenuOpen((value) => !value)} aria-label="Toggle navigation">{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
  </nav>;
}

function PresentationPreview({ mini = false }) {
  return <div className={`preview-frame ${mini ? 'preview-mini' : ''}`}>
    <div className="preview-top"><span>SLIDECRAFT / FIELD NOTES</span><span>01 — 04</span></div>
    <div className="preview-main"><span className="eyebrow">A FIELD GUIDE TO FOCUS</span><h3>The future of<br /><em>thoughtful</em> work.</h3><div className="preview-line" /><p>How better constraints make room for better ideas.</p></div>
    <div className="preview-bottom"><span>SLIDECRAFT</span><span>2024</span></div>
  </div>;
}

function LandingPage({ navigate }) {
  return <div className="marketing-page">
    <SiteNav navigate={navigate} />
    <main>
      <section className="hero-section">
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot" /> AI presentation studio</div><h1>Make the room<br /><em>remember.</em></h1><p className="hero-lede">SlideCraft turns the spark of an idea into a clear, considered presentation — so you can spend less time formatting and more time thinking.</p><div className="hero-actions"><Button icon={Sparkles} onClick={() => navigate('/generate')}>Create with AI</Button><button className="text-link" onClick={() => navigate('/templates')}>Browse templates <ArrowRight size={15} /></button></div><div className="hero-note"><span className="avatar-stack"><i>AM</i><i>JN</i><i>RK</i></span><span>Made for people with something to say.</span></div></div>
        <div className="hero-visual"><div className="orbit-note note-one">01 / outline</div><div className="orbit-note note-two">your point of view, amplified</div><PresentationPreview /><div className="hero-stamp"><span>EST.</span><strong>24</strong><span>SLIDECRAFT<br />STUDIO</span></div></div>
      </section>
      <section className="marquee-band"><div>THINK IN OUTLINES <span>✳</span> EDIT WITH INTENTION <span>✳</span> PRESENT WITH CLARITY <span>✳</span> THINK IN OUTLINES <span>✳</span></div></section>
      <section className="feature-section section-pad"><div className="feature-grid"><FeatureCard icon={Sparkles} number="01" title="Start with a thought" text="Describe what you’re working on and let a structured first draft appear in seconds." /><FeatureCard icon={SquarePen} number="02" title="Shape the story" text="Tighten the language, move the beats, and make every slide earn its place." /><FeatureCard icon={Download} number="03" title="Take it with you" text="Export a polished PowerPoint when your point of view is ready for the room." /></div></section>
      <section id="how-it-works" className="story-section section-pad"><div className="story-visual"><div className="story-number">02</div><div className="story-card"><div className="story-card-head"><span>YOUR IDEA</span><span><Check size={14} /> READY TO SHAPE</span></div><div className="story-lines"><span /><span /><span className="short" /></div><div className="story-card-foot">From a blank page to a story with a spine.</div></div></div><div className="story-copy"><div className="eyebrow">02 / How it works</div><h2>Good decks have<br /><em>a point of view.</em></h2><p>SlideCraft helps you find it. Give us the raw ingredients — a topic, an audience, a feeling — and we’ll help you make a deck that sounds like you.</p><div className="step-list"><div><b>01</b><span>Give us the context</span><small>Topic, audience, intention.</small></div><div><b>02</b><span>Find the throughline</span><small>Structure that makes sense.</small></div><div><b>03</b><span>Make it yours</span><small>Edit, refine, export.</small></div></div><Button variant="outline" onClick={() => navigate('/generate')}>Try the studio <ArrowRight size={15} /></Button></div></section>
      <section className="cta-section"><div className="eyebrow">A better way to begin</div><h2>Start with the<br /><em>thinking.</em></h2><Button icon={ArrowRight} onClick={() => navigate('/generate')}>Open SlideCraft</Button></section>
    </main>
    <footer className="site-footer"><Logo /><span>© 2024 SlideCraft Studio</span><div><button onClick={() => navigate('/templates')}>Templates</button><button onClick={() => navigate('/dashboard')}>Workspace</button></div></footer>
  </div>;
}

function FeatureCard({ icon: Icon, number, title, text }) { return <div className="feature-card"><div className="feature-icon"><Icon size={21} /></div><div className="feature-number">{number}</div><h3>{title}</h3><p>{text}</p><ArrowRight size={17} className="feature-arrow" /></div>; }

function AppShell({ children, navigate, title, eyebrow, action }) {
  return <div className="app-shell"><aside className="app-sidebar"><Logo /><div className="side-label">Workspace</div><div className="side-nav"><button onClick={() => navigate('/dashboard')} className="active"><Grid2X2 size={17} />Overview</button><button onClick={() => navigate('/generate')}><Sparkles size={17} />Create with AI</button><button onClick={() => navigate('/templates')}><LayoutTemplate size={17} />Templates</button></div><div className="side-label side-label-bottom">Your account</div><div className="side-nav"><button><Settings2 size={17} />Settings</button><button><BookOpen size={17} />Help center</button></div><div className="sidebar-user"><span className="user-avatar">MK</span><span><b>Minaal Khan</b><small>Personal workspace</small></span><MoreHorizontal size={17} /></div></aside><div className="app-main"><header className="app-header"><div className="mobile-shell-logo"><Logo /></div><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1></div><div className="header-actions">{action}<button className="icon-btn"><Search size={18} /></button><span className="user-avatar user-avatar-small">MK</span></div></header>{children}</div></div>;
}

function DashboardPage({ navigate }) {
  const { presentations, removePresentation, duplicatePresentation, createPresentation, savePresentation } = usePresentations();
  const [query, setQuery] = useState(''); const [filter, setFilter] = useState('All'); const [menu, setMenu] = useState(null); const [renameId, setRenameId] = useState(null); const [renameValue, setRenameValue] = useState('');
  const filtered = presentations.filter((item) => (filter === 'All' || item.category === filter) && item.title.toLowerCase().includes(query.toLowerCase()));
  const rename = (item) => { if (!renameValue.trim()) return; savePresentation({ ...item, title: renameValue.trim() }); setRenameId(null); };
  const createBlank = () => { const deck = createPresentation({ title: 'Untitled presentation', slides: [{ id: makeId('slide'), type: 'title', layout: 'title', title: 'Untitled presentation', subtitle: 'Start with an idea worth sharing', bullets: [], notes: '' }] }); navigate('/editor', deck.id); };
  return <AppShell navigate={navigate} eyebrow="Your workspace" title="Good morning, Minaal." action={<Button icon={Plus} onClick={createBlank}>New presentation</Button>}><div className="dashboard-content"><div className="dashboard-welcome"><div><p className="muted-copy">A clear page is a good place to start.</p></div><div className="dashboard-stats"><div><strong>{presentations.length.toString().padStart(2, '0')}</strong><span>Presentations</span></div><div><strong>{presentations.reduce((sum, item) => sum + item.slides.length, 0).toString().padStart(2, '0')}</strong><span>Slides created</span></div></div></div><div className="toolbar"><div className="search-box"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search presentations" /></div><div className="filter-wrap"><Filter size={15} /><select value={filter} onChange={(e) => setFilter(e.target.value)}><option>All</option><option>Strategy</option><option>Research</option><option>Growth</option><option>Operations</option><option>Product</option><option>Personal</option></select><ChevronDown size={14} /></div></div>{filtered.length === 0 ? <EmptyState onCreate={createBlank} /> : <div className="deck-grid">{filtered.map((item) => <div className="deck-card" key={item.id}><button className="deck-preview" onClick={() => navigate('/editor', item.id)}><div className={`deck-paper theme-${item.theme || 'forest'}`}><span className="deck-paper-eyebrow">SLIDECRAFT / {item.category?.toUpperCase()}</span><div><span className="deck-paper-kicker">01 — {item.slides.length.toString().padStart(2, '0')}</span><h3>{item.title}</h3><span className="deck-paper-rule" /></div><small>{item.slides[0]?.subtitle || 'A presentation in progress'}</small></div><span className="deck-count">{item.slides.length} slides</span></button><div className="deck-meta"><div>{renameId === item.id ? <div className="rename-row"><input autoFocus value={renameValue} onChange={(e) => setRenameValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && rename(item)} /><button onClick={() => rename(item)}><Check size={15} /></button></div> : <><h3>{item.title}</h3><span>{item.editedAt} <i>·</i> {item.category}</span></>}</div><div className="deck-menu-wrap"><button className="icon-btn" onClick={() => setMenu(menu === item.id ? null : item.id)}><MoreHorizontal size={18} /></button>{menu === item.id && <div className="context-menu"><button onClick={() => { setRenameId(item.id); setRenameValue(item.title); setMenu(null); }}><Edit3 size={14} />Rename</button><button onClick={() => { const copy = duplicatePresentation(item.id); setMenu(null); if (copy) navigate('/editor', copy.id); }}><Copy size={14} />Duplicate</button><button className="danger" onClick={() => { removePresentation(item.id); setMenu(null); }}><Trash2 size={14} />Delete</button></div>}</div></div></div>)}</div>}</div></AppShell>;
}

function EmptyState({ onCreate }) { return <div className="empty-state"><div className="empty-icon"><Presentation size={24} /></div><h2>No presentations here yet.</h2><p>Start with a blank canvas or let AI find the first shape of your story.</p><Button icon={Sparkles} onClick={onCreate}>Create your first deck</Button></div>; }

function GeneratorPage({ navigate }) {
  const { createPresentation } = usePresentations();
  const [form, setForm] = useState({ topic: '', description: '', audience: '', slides: 6, tone: 'Professional', language: 'English' }); const [loading, setLoading] = useState(false); const [error, setError] = useState('');
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const generate = async (e) => { e.preventDefault(); setError(''); if (!form.topic.trim() || !form.description.trim()) { setError('Add a topic and a little context so the first draft has a point of view.'); return; } setLoading(true); await new Promise((resolve) => setTimeout(resolve, 900)); const generated = generateDeck(form); const deck = createPresentation(generated); setLoading(false); navigate('/editor', deck.id); };
  return <div className="studio-page"><SiteNav navigate={navigate} /><div className="generator-layout"><div className="generator-intro"><button className="back-link" onClick={() => navigate('/')}><ArrowLeft size={15} />Back to home</button><div className="eyebrow">03 / Create with AI</div><h1>Give your idea<br /><em>a shape.</em></h1><p>Tell us enough to get started. You can change everything once the first draft is on the canvas.</p><div className="generator-tip"><Lightbulb size={17} /><span><b>A useful prompt is specific.</b><br />Try naming the tension, not just the topic.</span></div></div><form className="generator-form" onSubmit={generate}><div className="form-heading"><span>New presentation</span><span className="step-indicator">01 <i>/</i> 01</span></div><label>What are you presenting?<input value={form.topic} onChange={(e) => update('topic', e.target.value)} placeholder="e.g. The future of remote collaboration" /></label><label>Tell us a little more<textarea rows="4" value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="What should the audience understand, feel, or do after this?" /></label><div className="form-row"><label>Audience<input value={form.audience} onChange={(e) => update('audience', e.target.value)} placeholder="e.g. Product leaders" /></label><label>Slides<select value={form.slides} onChange={(e) => update('slides', Number(e.target.value))}><option value="4">4 slides</option><option value="6">6 slides</option><option value="8">8 slides</option><option value="10">10 slides</option></select></label></div><div className="form-row"><label>Tone<select value={form.tone} onChange={(e) => update('tone', e.target.value)}><option>Professional</option><option>Educational</option><option>Creative</option><option>Informative</option></select></label><label>Language<select value={form.language} onChange={(e) => update('language', e.target.value)}><option>English</option><option>Spanish</option><option>French</option><option>German</option></select></label></div>{error && <div className="form-error"><X size={15} />{error}</div>}<Button type="submit" icon={loading ? Zap : Sparkles} className="generate-submit">{loading ? 'Finding the throughline…' : 'Generate first draft'}</Button><small className="form-disclaimer">Your first draft is always editable. No idea is precious until it gets better.</small></form></div></div>;
}

function generateDeck(form) {
  const topic = form.topic.trim(); const audience = form.audience.trim() || 'your audience'; const base = [
    { layout: 'title', type: 'title', title: topic, subtitle: `A ${form.tone.toLowerCase()} perspective for ${audience}`, bullets: [] },
    { layout: 'content', type: 'content', title: 'The question behind the topic', subtitle: form.description, bullets: ['What is changing now', 'Why it matters to this audience', 'What becomes possible next'] },
    { layout: 'image-text', type: 'image', title: 'A useful way to see it', subtitle: 'The strongest ideas are easier to act on when they have a simple frame.', bullets: ['Start with the human tension', 'Make the invisible visible', 'Give the team a next move'] },
    { layout: 'content', type: 'content', title: 'Three signals worth watching', subtitle: 'Patterns become more useful when you name them plainly.', bullets: ['Momentum is building around the problem', 'Old assumptions are starting to loosen', 'Small experiments can create evidence'] },
    { layout: 'content', type: 'content', title: 'What this means for the room', subtitle: `A point of view designed for ${audience}.`, bullets: ['Align on the decision', 'Choose one constraint', 'Leave with a concrete next step'] },
    { layout: 'conclusion', type: 'conclusion', title: 'The next move is yours', subtitle: 'Make the idea easy to remember, then make it easy to act on.', bullets: [] }
  ];
  const count = Number(form.slides); const slides = base.slice(0, count).map((slide, index) => ({ ...slide, id: makeId('slide'), title: index === 0 ? slide.title : slide.title }));
  while (slides.length < count) slides.push({ id: makeId('slide'), layout: 'content', type: 'content', title: 'A closer look', subtitle: 'Keep the story moving with one clear idea.', bullets: ['A useful observation', 'A decision to make', 'A next step to test'] });
  return { title: topic, category: 'Draft', theme: 'forest', editedAt: 'Just now', slides };
}

function TemplatesPage({ navigate }) {
  const { createPresentation } = usePresentations(); const [active, setActive] = useState('All'); const categories = ['All', ...new Set(templateCatalog.map((template) => template.category))]; const visible = active === 'All' ? templateCatalog : templateCatalog.filter((template) => template.category === active);
  const useTemplate = (template) => { const deck = createPresentation({ title: template.name, category: template.category, theme: 'forest', slides: template.slides.map((title, index) => ({ id: makeId('slide'), type: index === 0 ? 'title' : index === template.slides.length - 1 ? 'conclusion' : 'content', layout: index === 0 ? 'title' : index === template.slides.length - 1 ? 'conclusion' : 'content', title, subtitle: index === 0 ? template.description : 'A clear section to make the story easier to follow.', bullets: index === 0 || index === template.slides.length - 1 ? [] : ['A point worth making', 'A detail that earns attention', 'A next step for the room'] })) }); navigate('/editor', deck.id); };
  return <div className="studio-page"><SiteNav navigate={navigate} /><div className="templates-page"><div className="templates-heading"><div><div className="eyebrow">04 / Start somewhere good</div><h1>Templates with<br /><em>a point of view.</em></h1></div><p>Not a collection of costumes. A set of considered starting points for the work you already want to do.</p></div><div className="template-tabs">{categories.map((category) => <button key={category} className={active === category ? 'active' : ''} onClick={() => setActive(category)}>{category}</button>)}</div><div className="template-grid">{visible.map((template) => <button className="template-card" key={template.id} onClick={() => useTemplate(template)}><div className="template-paper" style={{ '--template-accent': template.accent }}><span className="template-paper-label">{template.category} / 01</span><div><h3>{template.name}</h3><span className="template-paper-line" /></div><span className="template-paper-footer">SLIDECRAFT STUDIO</span></div><div className="template-card-meta"><div><h3>{template.name}</h3><p>{template.description}</p></div><ArrowUp size={17} /></div></button>)}</div></div></div>;
}

function EditorPage({ id, navigate }) {
  const { presentations, savePresentation } = usePresentations(); const original = presentations.find((item) => item.id === id) || presentations[0]; const [deck, setDeck] = useState(original); const [activeIndex, setActiveIndex] = useState(0); const [saved, setSaved] = useState(false); const [aiBusy, setAiBusy] = useState(''); const [mobilePanel, setMobilePanel] = useState('slides');
  useEffect(() => { if (original) setDeck(original); }, [id]);
  if (!deck) return <EmptyState onCreate={() => navigate('/generate')} />;
  const slide = deck.slides[activeIndex] || deck.slides[0];
  const updateSlide = (changes) => setDeck((current) => ({ ...current, slides: current.slides.map((item, index) => index === activeIndex ? { ...item, ...changes } : item) }));
  const updateBullet = (index, value) => updateSlide({ bullets: slide.bullets.map((bullet, bulletIndex) => bulletIndex === index ? value : bullet) });
  const save = () => { savePresentation(deck); setSaved(true); setTimeout(() => setSaved(false), 1600); };
  const addSlide = () => { const next = { id: makeId('slide'), type: 'content', layout: 'content', title: 'A new idea', subtitle: 'Give this slide one job.', bullets: ['A useful point', 'A supporting detail', 'A clear next move'] }; setDeck((current) => ({ ...current, slides: [...current.slides, next] })); setActiveIndex(deck.slides.length); };
  const duplicate = () => { const copy = { ...slide, id: makeId('slide'), title: `${slide.title} — continued`, bullets: [...slide.bullets] }; setDeck((current) => ({ ...current, slides: [...current.slides.slice(0, activeIndex + 1), copy, ...current.slides.slice(activeIndex + 1)] })); setActiveIndex(activeIndex + 1); };
  const remove = () => { if (deck.slides.length <= 1) return; const nextSlides = deck.slides.filter((_, index) => index !== activeIndex); setDeck((current) => ({ ...current, slides: nextSlides })); setActiveIndex(Math.max(0, Math.min(activeIndex, nextSlides.length - 1))); };
  const reorder = (direction) => { const nextIndex = activeIndex + direction; if (nextIndex < 0 || nextIndex >= deck.slides.length) return; const slides = [...deck.slides]; [slides[activeIndex], slides[nextIndex]] = [slides[nextIndex], slides[activeIndex]]; setDeck((current) => ({ ...current, slides })); setActiveIndex(nextIndex); };
  const aiAction = async (action) => { setAiBusy(action); await new Promise((resolve) => setTimeout(resolve, 650)); if (action === 'title') updateSlide({ title: suggestTitle(slide.title) }); if (action === 'improve') updateSlide({ subtitle: improveText(slide.subtitle), bullets: slide.bullets.map((bullet) => improveText(bullet)) }); if (action === 'summarize') updateSlide({ subtitle: 'A sharper, shorter version of the idea — with the signal intact.', bullets: slide.bullets.slice(0, 3) }); if (action === 'expand') updateSlide({ bullets: [...slide.bullets, 'One more detail to help the idea land.'] }); if (action === 'new') addSlide(); setAiBusy(''); };
  return <div className="editor-page"><header className="editor-topbar"><div className="editor-brand"><button className="back-square" onClick={() => { save(); navigate('/dashboard'); }}><ArrowLeft size={17} /></button><Logo /><span className="editor-divider" /><div className="deck-name"><span>Editing</span><b>{deck.title}</b></div></div><div className="editor-top-actions"><span className={`save-status ${saved ? 'saved' : ''}`}>{saved ? <><Check size={14} />Saved</> : 'Last edited just now'}</span><Button variant="subtle" icon={Download} onClick={() => exportPresentation(deck)}>Export</Button><Button icon={Check} onClick={save}>Save</Button></div></header><div className="editor-mobile-tabs"><button className={mobilePanel === 'slides' ? 'active' : ''} onClick={() => setMobilePanel('slides')}>Slides</button><button className={mobilePanel === 'canvas' ? 'active' : ''} onClick={() => setMobilePanel('canvas')}>Canvas</button><button className={mobilePanel === 'design' ? 'active' : ''} onClick={() => setMobilePanel('design')}>Design</button></div><div className="editor-layout"><aside className={`slides-panel ${mobilePanel === 'slides' ? 'mobile-visible' : ''}`}><div className="panel-heading"><span>Slides <b>{deck.slides.length}</b></span><button className="icon-btn" onClick={addSlide}><Plus size={17} /></button></div><div className="thumbnails">{deck.slides.map((item, index) => <button key={item.id} className={`thumbnail ${index === activeIndex ? 'active' : ''}`} onClick={() => setActiveIndex(index)}><span className="thumbnail-number">{String(index + 1).padStart(2, '0')}</span><MiniSlide slide={item} /></button>)}</div><button className="add-slide-btn" onClick={addSlide}><Plus size={15} />Add slide</button></aside><main className={`canvas-panel ${mobilePanel === 'canvas' ? 'mobile-visible' : ''}`}><div className="canvas-toolbar"><div><button className="icon-btn" onClick={() => reorder(-1)} title="Move slide up"><ArrowUp size={16} /></button><button className="icon-btn" onClick={() => reorder(1)} title="Move slide down"><ArrowDown size={16} /></button></div><span>{String(activeIndex + 1).padStart(2, '0')} <i>/</i> {String(deck.slides.length).padStart(2, '0')}</span><div><button className="icon-btn" onClick={() => setActiveIndex(Math.max(0, activeIndex - 1))}><ChevronLeft size={17} /></button><button className="icon-btn" onClick={() => setActiveIndex(Math.min(deck.slides.length - 1, activeIndex + 1))}><ChevronRight size={17} /></button></div></div><div className="canvas-wrap"><div className={`slide-canvas canvas-${slide.layout || 'content'} align-${slide.align || 'left'}`} style={{ '--slide-bg': slide.background || '#F7F4EC', '--slide-accent': THEME_COLORS[deck.theme] || THEME_COLORS.forest }}><span className="canvas-overline">SLIDECRAFT / {String(activeIndex + 1).padStart(2, '0')}</span><div className="canvas-content">{slide.layout === 'image-text' && <div className="canvas-image"><div className="image-cross"><span /><span /></div><span>IMAGE SPACE</span></div>}<div className="canvas-copy"><input className="canvas-title-input" value={slide.title} onChange={(e) => updateSlide({ title: e.target.value })} /><textarea className="canvas-subtitle-input" value={slide.subtitle || ''} onChange={(e) => updateSlide({ subtitle: e.target.value })} rows={2} />{slide.bullets.length > 0 && <div className="canvas-bullets">{slide.bullets.map((bullet, index) => <div className="canvas-bullet" key={index}><span /> <input value={bullet} onChange={(e) => updateBullet(index, e.target.value)} /></div>)}</div>}</div></div><div className="canvas-footer"><span>SLIDECRAFT STUDIO</span><span>{deck.title}</span></div></div></div></main><aside className={`design-panel ${mobilePanel === 'design' ? 'mobile-visible' : ''}`}><div className="panel-heading"><span>Design & assist</span><Settings2 size={16} /></div><div className="assist-block"><div className="assist-label"><Sparkles size={14} />AI assist</div><div className="assist-actions"><button onClick={() => aiAction('improve')} disabled={!!aiBusy}><Wand2 size={14} />{aiBusy === 'improve' ? 'Improving…' : 'Improve writing'}</button><button onClick={() => aiAction('summarize')} disabled={!!aiBusy}><List size={14} />Summarize content</button><button onClick={() => aiAction('title')} disabled={!!aiBusy}><Lightbulb size={14} />Suggest a title</button><button onClick={() => aiAction('expand')} disabled={!!aiBusy}><Plus size={14} />Expand content</button><button onClick={() => aiAction('new')} disabled={!!aiBusy}><FilePlus2 size={14} />Generate new slide</button></div></div><div className="control-block"><div className="control-label">Layout</div><div className="layout-options">{[['title', 'Title'], ['content', 'Content'], ['image-text', 'Image + text'], ['conclusion', 'Conclusion']].map(([value, label]) => <button key={value} className={slide.layout === value ? 'active' : ''} onClick={() => updateSlide({ layout: value })}><span className={`layout-glyph glyph-${value}`} />{label}</button>)}</div></div><div className="control-block"><div className="control-label">Slide color</div><div className="color-options">{['#F7F4EC', '#FFFFFF', '#254D3A', '#292D2A', '#E8DED0'].map((color) => <button key={color} style={{ background: color }} className={slide.background === color || (!slide.background && color === '#F7F4EC') ? 'active' : ''} onClick={() => updateSlide({ background: color })} aria-label={color} />)}</div></div><div className="control-block"><div className="control-label">Alignment</div><div className="alignment-options"><button className={(slide.align || 'left') === 'left' ? 'active' : ''} onClick={() => updateSlide({ align: 'left' })}><AlignLeft size={16} /></button><button className={slide.align === 'center' ? 'active' : ''} onClick={() => updateSlide({ align: 'center' })}><AlignCenter size={16} /></button></div></div><div className="slide-actions"><button onClick={duplicate}><Copy size={15} />Duplicate slide</button><button onClick={remove} className="danger"><Trash2 size={15} />Delete slide</button></div></aside></div></div>;
}

function MiniSlide({ slide }) { return <div className={`mini-slide mini-${slide.layout || 'content'}`}><span>{slide.title}</span><small>{slide.subtitle}</small>{slide.bullets?.length > 0 && <i />}</div>; }
function suggestTitle(title) { const clean = title.replace(/[.!?]$/, ''); return clean.length > 48 ? `${clean.slice(0, 45)}…` : `The ${clean.toLowerCase()} worth remembering`; }
function improveText(text) { if (!text) return text; return text.replace(/^./, (char) => char.toUpperCase()).replace(/[.]?$/, '.'); }

async function exportPresentation(deck) {
  try {
    const module = await import('pptxgenjs'); const pptx = new module.default(); pptx.layout = 'LAYOUT_WIDE'; pptx.author = 'SlideCraft'; pptx.subject = deck.title; pptx.title = deck.title;
    deck.slides.forEach((slide) => { const page = pptx.addSlide(); const bg = slide.background || '#F7F4EC'; page.background = { color: bg.replace('#', '') }; page.addText(slide.title, { x: 0.8, y: 1.15, w: 11, h: 0.8, fontFace: 'Aptos Display', fontSize: slide.layout === 'title' ? 34 : 27, bold: true, color: bg === '#254D3A' || bg === '#292D2A' ? 'F7F4EC' : '292D2A', margin: 0 }); if (slide.subtitle) page.addText(slide.subtitle, { x: 0.8, y: 2.15, w: 9.5, h: 0.65, fontFace: 'Aptos', fontSize: 14, color: bg === '#254D3A' || bg === '#292D2A' ? 'D9E1D8' : '68716A', breakLine: false, margin: 0 }); if (slide.bullets?.length) page.addText(slide.bullets.map((bullet) => ({ text: bullet, options: { bullet: { indent: 14 } } })), { x: 0.95, y: 3.2, w: 9.5, h: 2, fontFace: 'Aptos', fontSize: 18, color: bg === '#254D3A' || bg === '#292D2A' ? 'FFFFFF' : '292D2A', breakLine: false, paraSpaceAfterPt: 14, margin: 0.05 }); page.addText('SLIDECRAFT STUDIO', { x: 0.8, y: 6.8, w: 3, h: 0.2, fontFace: 'Aptos', fontSize: 8, color: bg === '#254D3A' || bg === '#292D2A' ? 'A9B8A2' : '7B857D', charSpacing: 1.4, margin: 0 }); }); await pptx.writeFile({ fileName: `${deck.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'slidecraft-deck'}.pptx` });
  } catch { const blob = new Blob([JSON.stringify(deck, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'slidecraft-presentation.json'; anchor.click(); URL.revokeObjectURL(url); }
}

export default App;
