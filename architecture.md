# SlideCraft architecture

## Product shape
SlideCraft is a single-page React workspace with four primary surfaces: marketing landing page, presentation dashboard, AI generator, template gallery, and a focused three-pane editor. Presentation data is stored in LocalStorage behind a small service boundary so it can move to REST or a database without rewriting components.

## Design direction
- **Design movement:** Editorial software for people who think in outlines: quiet Swiss typography, warm paper, and a studio-like canvas.
- **Core principles:** Intentional whitespace; clear hierarchy; direct manipulation; visual calm.
- **Color philosophy:** Forest green signals craft and confidence, warm ivory keeps the workspace humane, terracotta creates a single moment of action, sage supports secondary information, and charcoal carries readable contrast.
- **Layout paradigm:** A left-anchored editorial rail with a broad working canvas; marketing pages use asymmetrical columns rather than centered card grids.
- **Signature elements:** The tiny numbered eyebrow; the paper-white deck preview; terracotta action marker used sparingly on primary CTAs.
- **Interaction philosophy:** Every action is immediate and legible. Controls use plain labels and compact icon affordances; destructive actions are explicit.
- **Animation:** Only short fades and slide transitions where they clarify a state change. No looping decoration or glow.
- **Typography:** Fraunces for expressive display moments and Inter for interface text, with 12px uppercase metadata and generous line height.
- **Brand essence:** A thoughtful AI presentation studio for teams who want sharper ideas, not louder slides. Personality: composed, editorial, useful.
- **Brand voice:** Specific, warm, never breathless. Example: “Start with the thinking. We’ll help with the shape.” and “Make the room remember.”
- **Wordmark:** SlideCraft is set in a slightly tight display face with a small terracotta square to the left, like a registration mark in a print studio.
- **Signature brand color:** Forest Green `#254D3A`.

## Runtime
Vite serves the React client. `src/services/presentationService.js` owns persistence and API-ready method names. `src/services/aiService.js` provides deterministic local generation now and can call `/api/*` when a server handler is connected. PowerPoint export is isolated in `src/services/exportService.js`.
