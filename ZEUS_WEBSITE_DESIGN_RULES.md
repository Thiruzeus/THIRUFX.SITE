# ZEUS / THIRUFX — WEBSITE DESIGN RULES (complete)

Scope: the public marketing website (thirufx.site) only. The trading terminal and the member portal follow `ZEUS_DESIGN_PROMPT.md`; this document governs the website. Where they overlap, tokens are identical. Every value below is a rule. Do not replace a value with a "similar" one without writing the reason in `docs/design-decisions.md`.

Priority when rules conflict: 1. Truth and honesty → 2. Accessibility → 3. Performance → 4. Brand consistency → 5. Visual flair.

---

## 1. Design intent
**Visual thesis:** a cinematic, near-black trading instrument. Heavy condensed type, signal-red accent, hairline structure, one strong 3D moment, restrained motion. It should feel like looking at a precision machine, not a template.
**Three words:** DENSE, CALM, EXACT.
- Dense: real information on every screen, never filler.
- Calm: few colours, one motion idea per section.
- Exact: aligned numbers, 1 px rules, consistent spacing.
**Rule of one:** each section has exactly one focal element, one primary action and one motion idea.

### Anti-"AI look" rules (reject your own work if it breaks one)
- No purple/blue gradient blobs, no glowing orbs, no gradient text (except none).
- No emoji as icons. No stock photos, no AI-generated faces or people, no 3D coins, rockets or robots.
- No glass-blur cards. Blur is allowed only on the sticky navigation (12 px) and modals.
- No grid of identical rounded cards with an icon on top. Vary structure: lists with hairlines, numbered rows, split layouts.
- No centred-everything layouts. Align to the left edge of the grid; centre only a single short statement.
- No filler words: "revolutionary", "cutting-edge", "next-gen", "seamless", "supercharge", "unlock", "institutional-grade", "AI-powered" (unless literally true and proven).
- No fake proof: no logo walls, testimonials, user counts, ratings, "trusted by", awards, live profit figures, leaderboards or prices.
- No default look of any component library or template. Every component is built to these tokens.
- Do not copy another site's layout, copy, scenes, assets or code. Inspiration = high-level principles only. Never hotlink another company's asset storage.

---

## 2. Tokens (put in `src/styles/tokens.css`; every colour and size in components must come from a token)
```css
:root{
  color-scheme: dark;
  /* colour */
  --bg:#08080a; --s1:#0e0e12; --s2:#14141a; --s3:#1b1b22;
  --text:#f3f1ea; --text-2:#c9c7be; --muted:#9a998f;
  --line:rgba(243,241,234,.12); --line-strong:rgba(243,241,234,.24);
  --accent:#ff3b1d; --accent-2:#ff6a3d; --accent-ink:#08080a;
  --up:#2fd38a; --down:#ff4d3a; --warn:#ffd27a; --info:#6aa8ff;
  --focus:#f3f1ea;
  /* type */
  --font-display:"Anton","Impact","Arial Narrow",sans-serif;
  --font-ui:"Onest","Inter","Segoe UI",system-ui,sans-serif;
  /* spacing (4-pt) */
  --sp-1:4px; --sp-2:8px; --sp-3:12px; --sp-4:16px; --sp-6:24px; --sp-8:32px; --sp-12:48px; --sp-16:64px; --sp-24:96px; --sp-32:128px;
  /* layout */
  --container:1200px; --container-wide:1440px; --gutter:24px; --nav-h:72px;
  /* radius */
  --r-1:2px; --r-2:4px; --r-pill:999px;
  /* motion */
  --ease-out:cubic-bezier(.16,1,.3,1); --ease-soft:cubic-bezier(.22,1,.36,1);
  --d-micro:150ms; --d-ui:300ms; --d-reveal:900ms; --d-scene:1200ms;
}
@media (min-width:768px){:root{--gutter:40px}}
@media (min-width:1280px){:root{--gutter:64px}}
```
**Colour roles:** `--bg` page; `--s1` alternate sections and panels; `--s2` inputs and hover rows; `--s3` selected states. `--accent` is for ONE call to action per screen, small markers, key words in headlines and active states. Green and red mean profit/loss or up/down only, never decoration. `--warn` is for risk notices and "In progress" badges.
**Contrast (verify with a script and save the table in `docs/proof/site/contrast.md`):** body text ≥ 7:1 on its surface, UI text ≥ 4.5:1, large text and icons ≥ 3:1. If a token fails, change the token, not the rule.
**Grain:** 3% opacity noise overlay on `--bg` sections only, generated as a small inline SVG (≤ 2 KB), not on images or text blocks.
**Elevation:** none on cards (use hairlines). One shadow only, for modals and menus: `0 24px 64px rgba(0,0,0,.65)`.
**Borders:** always 1 px `--line`; 1 px `--line-strong` for active or hover. Never thicker, except the 2 px focus ring.

---

## 3. Typography
Fonts are self-hosted (woff2, Latin subset), `font-display: swap`, preload Anton 400 and Onest 400/600 only. Total font payload ≤ 90 KB. No other families. No icon fonts.

| Token | Family | Size (fluid) | Line-height | Weight | Tracking | Case | Use |
|---|---|---|---|---|---|---|---|
| `display-hero` | Anton | `clamp(64px, 11vw, 176px)` | 0.88 | 400 | −0.01em | UPPER | Home hero only |
| `h1` | Anton | `clamp(48px, 7vw, 112px)` | 0.92 | 400 | −0.01em | UPPER | Page titles |
| `h2` | Anton | `clamp(36px, 5vw, 72px)` | 0.95 | 400 | −0.005em | UPPER | Section titles |
| `h3` | Anton | `clamp(24px, 2.4vw, 32px)` | 1.1 | 400 | 0 | UPPER | Card/row titles |
| `lead` | Onest | `clamp(18px, 1.6vw, 22px)` | 1.5 | 400 | 0 | Sentence | Intro under headings |
| `body` | Onest | 17px | 1.65 | 400 | 0 | Sentence | Paragraphs |
| `ui` | Onest | 15px | 1.5 | 500–600 | 0 | Sentence | Buttons, nav, form text |
| `small` | Onest | 14px | 1.5 | 400 | 0 | Sentence | Captions, legal |
| `label` | Onest | 12px | 1.2 | 600 | 0.18em | UPPER | Eyebrows, badges, table heads |
| `num` | Onest | inherits | — | 500–600 | 0 | — | All figures, tabular |

Rules
- Anton is uppercase only and only for display text. Never set paragraphs in Anton.
- Line length: body ≤ 62 characters per line (`max-width: 62ch`); headings ≤ 18ch for h2.
- `font-variant-numeric: tabular-nums lining-nums` on every number; slashed zero in any price or code readout.
- Minimum text size 12 px (labels only); body never below 16 px on mobile.
- Maximum two font weights per screen section. No italics except inside long-form docs.
- Headline accent: at most one word or line in `--accent` per headline.

---

## 4. Layout system
- **Container:** 1200 px content, 1440 px for full-bleed media and the hero; gutters 24/40/64 px (mobile/tablet/desktop).
- **Grid:** 12 columns, gap 24 px (mobile 16 px). Prefer asymmetric splits: 5/7, 4/8, 3/9. Avoid 6/6 unless comparing.
- **Section rhythm:** vertical padding 128 px desktop, 96 px tablet, 64 px mobile. Sections are separated by a 1 px `--line` top border, not by colour changes. Alternate `--bg` and `--s1` at most every second section.
- **Section header pattern:** `label` eyebrow with a 6 px accent dot → `h2` → `lead`, left-aligned, header block ≤ 7 columns.
- **Numbering:** use "01 — Name" for ordered content (steps, phases). Numbers in `label` style, accent colour.
- **Alignment:** left edges align across sections; baseline grid of 8 px for vertical rhythm.
- **Breakpoints:** 480, 768, 1024, 1280, 1536. Mobile first. Above 1536 the container stays at its maximum and the background continues.
- **Page templates:** `Home`, `Content` (title, lead, body), `Docs` (sidebar 280 px + article 720 px + on-this-page 240 px), `Legal` (single column 720 px), `Form` (single column 560 px), `404`.

---

## 5. Navigation and footer
**Header:** 72 px, logo left (bolt mark + "ThiruFX" in Anton 22 px), links centre or right (`ui` 15 px), one primary action right. Transparent on the hero; after 80 px of scroll becomes `rgba(8,8,10,.85)` with 12 px blur and a 1 px bottom line. Hides when scrolling down, returns when scrolling up (not on pages with a sticky docs sidebar). Active link: 2 px accent underline that grows from the left in 300 ms.
**Mobile menu:** full-screen `--bg` panel, links in Anton 40 px uppercase, staggered rise (60 ms per item, 600 ms, `--ease-out`), close button 44 px, focus trapped, Esc closes.
**Skip link:** first focusable element, visible on focus.
**Footer:** four columns (Product, Learn, Company, Legal), then a full-width risk warning block (`--warn` 1 px border, 6% fill), then copyright. The risk warning appears on every page.
**Status line:** a thin 32 px strip under the header on the home page showing the product status ("Zeus Terminal — in development. Not yet released."). Updated from the feature ledger, never hand-typed.

---

## 6. Components (each: default, hover, active, focus-visible, disabled, loading, error)
| Component | Spec |
|---|---|
| Button | Heights 48 (lg) / 40 (md). Padding 0 24. Pill. `ui` 600. Primary: bg `--accent`, text `--accent-ink`, hover `--accent-2` and lift −2 px (150 ms). Secondary: 1 px `--line-strong`, hover fill `--s2`. Arrow icon nudges 4 px right on hover. One primary button per viewport. |
| Link | Underline offset 4 px, 1 px, colour `--text-2`; hover colour `--text` and underline becomes accent. |
| Badge | Height 22, `label` style, pill, 1 px border + 12% fill. Available `--up` with check icon; In progress `--warn` with half-circle icon; Planned `--muted` with dashed circle icon; Idea `--muted`. Text always present. |
| Hairline row | The default list/card pattern: top border `--line`, padding 24 px 0, grid of number / title / text / badge. Hover: background `--s1`, left 2 px accent rail. |
| Step | Large Anton number (64 px, outline in `--line-strong`), title h3, body, small diagram. |
| Accordion (FAQ) | Native `details`/`summary` styled; row 64 px; plus icon rotates 45° (300 ms); keyboard operable. |
| Callout | 1 px border + 6% tint of its role colour; icon; title; text. Roles: info, warning (risk), success. |
| Browser frame | For screenshots: 1 px `--line-strong` border, radius 2 px, 28 px top bar with three 8 px dots in `--muted`, a "Sample data" or "Screenshot" label top-right in `label` style. |
| Code block | `--s1`, 1 px line, JetBrains Mono 13 px, copy button. Docs only. |
| Form field | Label always visible above (label style), input height 48, bg `--s2`, 1 px `--line`, radius 4, focus border `--line-strong` plus 2 px focus ring, error text below in `--down` with icon. |
| Toast/notice | Only for form results; 4 s; `role="status"`. |
| Tabs | Underline style; arrow keys; `role="tablist"`. |
| Timeline (roadmap) | Vertical 1 px line, 10 px nodes coloured by status, entries with date, title, badge. |
| Table | Hairline rows, sticky header on long tables, numeric columns right-aligned, scrolls horizontally on mobile inside its own container. |

Every interactive component: visible focus ring (2 px `--focus`, offset 3 px), keyboard operation, ARIA role/label, touch target ≥ 44 px.

---

## 7. Imagery, icons and media
- **Screenshots** come only from the running product. Remove or replace private data (accounts, tickets, balances). Anything made-up is labelled "Sample data" inside the frame. No mock-ups of unbuilt features.
- **Icons:** one custom SVG set, 24 px grid, 1.5 px stroke, round caps, `currentColor`. Delivered as an inline sprite. At least: arrow, check, close, plus, download, shield, chart, replay, play, risk, lock, terminal, clock, document, external link.
- **Illustration/diagrams:** hand-built inline SVG in tokens only (hairlines, accent nodes). The "How it works" diagram shows: your PC → Zeus + MetaTrader 5 → your broker; optional portal account. Label what stays local.
- **Photography:** none by default. If the owner photo is used: monochrome treatment, 4:5, radius 2 px, real photo only.
- **Video:** none autoplaying with sound; short muted loops only if ≤ 1.5 MB, with a poster, `playsinline`, paused off-screen and under reduced motion.
- **Formats and sizes:** AVIF with WebP fallback, explicit `width`/`height`, `loading="lazy"` (not on the LCP image), responsive `srcset`; hero poster ≤ 80 KB, other images ≤ 180 KB each.
- **Open Graph images:** 1200×630, generated from a template, tokens only, no screenshots with private data.
- **Provenance:** every image, icon, shader and font recorded in `docs/third-party.md` with source and licence. Own work is marked "original".

---

## 8. Motion system
**Principles:** motion explains structure or directs attention; one idea per section; never decorative loops except the 3D hero. Animate only `transform`, `opacity` and (sparingly) `clip-path` and `filter`. Never animate width, height, top, left, margin.
**Stack:** GSAP for animation and ScrollTrigger; exactly ONE smooth-scroll engine (Lenis, `lerp` 0.1, anchor offset = nav height); native scrolling on touch devices; CSS for simple hover/focus.
**Tokens:** micro 150 ms, UI 300 ms, reveal 900 ms, scene 1200 ms; easing `cubic-bezier(.16,1,.3,1)`.

| Pattern | Spec |
|---|---|
| Page load | Hero text rises by line: `translateY(110% → 0)` inside `overflow:hidden` lines, 900 ms, 80 ms stagger. No full-screen preloader (it hurts LCP). |
| Hero name | Letter-by-letter rise only for the word "ZEUS": 52 ms stagger, 900 ms. |
| Section reveal | Heading by line (80–90 ms stagger); body `translateY(24px) + opacity` 800 ms; lists stagger 70 ms. Trigger when 15% visible, once. |
| Image reveal | `clip-path: inset(0 0 100% 0) → inset(0)` 1200 ms plus inner image scale 1.12 → 1. |
| Number counters | Only for real, static facts (such as "3 steps"); never animate live-looking P/L. |
| Hover | Lift −2 px / fill change 150 ms; arrow nudge 4 px; row rail grows 2 px. |
| Parallax | ±40 px maximum, hero and one image section only. |
| Pinned scroll | At most ONE pinned section per page (the "How it works" steps on desktop), with a non-pinned fallback below 1024 px and under reduced motion. |
| Cursor | Desktop with fine pointer only: 36 px ring following with lerp 0.2, grows to 64 px on links/buttons, hidden on touch. Native cursor stays visible inside inputs and text areas. |
| Page transitions | None, or a 200 ms fade. No heavy route transitions. |

**Reduced motion (`prefers-reduced-motion: reduce`):** all reveals show final state immediately; no parallax, no pinning, no cursor effect, 3D scene replaced by its static poster, Lenis disabled.
**Performance rules:** no scroll listeners without `passive`; use ScrollTrigger and IntersectionObserver; `will-change` only on elements while animating; kill triggers on route change.

---

## 9. 3D hero specification (home page only)
- **Scene:** wireframe terrain, 128 × 128 segments, line colour `--accent` at 55% opacity fading to 0 at 85% of the view distance, transparent background over `--bg`. Heights come from smoothed noise, optionally shaped by a short static sample series stored in the repo and labelled "sample data" in the source.
- **Camera:** FOV 35, position (0, 2.4, 5.2), looking at (0, 0.2, 0). Slow rotation 0.02 rad/s. Pointer parallax ±0.12 rad with lerp 0.05.
- **Optional polish (High effects only):** one bloom pass strength 0.3.
- **Performance rules:** lazy-load the Three.js chunk after first paint (`requestIdleCallback`), tree-shaken, ≤ 150 KB gzip for the 3D chunk; render scale 0.5–0.75; device pixel ratio capped at 1.5; pause when off-screen (IntersectionObserver) and when the tab is hidden; auto-downgrade Low → Off if FPS < 45 for 3 s; dispose geometries, materials, textures and the renderer on unmount; handle WebGL context loss.
- **Fallback:** a static poster (WebP ≤ 80 KB) is part of the first paint and stays when WebGL is unavailable, on mobile (default), under reduced motion, and under data-saver. The page is complete and attractive without the scene.
- **Rule:** the 3D scene never sits behind body text. Text over it uses at least a 7:1 contrast against the darkest and brightest scene pixels (test by screenshot sampling).
- **No third-party scenes, models or shaders** unless licensed and recorded. Build original ones.

---

## 10. Copy and tone
- Voice: short, factual, trader-direct. Second person only where needed. Verb-first buttons. Numbers with units. No exclamation marks. No jokes about risk.
- Headline formula: state the thing, then the constraint. Example: "A trading terminal that runs on your own PC."
- Allowed claims: only what the feature ledger marks `available`. Everything else uses "planned" or "in development" wording and carries a badge.
- Examples: "Practise on a built-in paper account before risking real money." / "Your broker logins stay on your computer." / "Status: in development. No release yet."
- Never write: guaranteed, risk-free, signals, profit claims, "verified" (unless a verification process exists), "trusted by", prices, discounts, countdowns, scarcity.
- Risk language: on every page footer and next to any trading claim: "Trading leveraged products such as forex and CFDs carries a high risk of loss. Zeus Terminal is software, not financial advice, and does not guarantee profits."
- Dates `30 Nov 2026`; times 24 h with UTC label; money with currency symbol and two decimals only in labelled examples.
- Button and link names are unique and descriptive (no "Click here").

---

## 11. Page-by-page layout
**Home (`/`)**
1. Status strip (32 px).
2. Hero (min-height 92 svh): label "Trading terminal", `display-hero` "ZEUS", subline (lead, ≤ 14 words), status badge, primary "See what is planned", secondary "Risk warning", 3D scene right/behind, poster fallback.
3. "What it is" — 5/7 split: statement left, three hairline rows right (Local, Paper first, Risk guards).
4. "How it works" — pinned 3-step sequence on desktop: 01 Install on your PC, 02 Add your own account (paper by default), 03 Trade with guards on. Diagram on the right.
5. "Product views" — real screenshots in browser frames, one large + two small, each with a caption and a "Sample data" label if needed.
6. "Features and status" — hairline list grouped by area, each row with a status badge from the ledger.
7. "Safety" — kill switch, margin check, paper-before-live, local-only; each with one sentence and one diagram element. Includes the honest limits ("Simulated results differ from live").
8. "Roadmap" — vertical timeline from `roadmap.json`.
9. "Updates" — mailto link or email field (Turnstile only when the API exists), no countdown.
10. FAQ — accordion, 8–10 real questions.
11. Footer with risk block.
**Features (`/features`):** left sticky filter by area and status; right hairline list. **How it works (`/how-it-works`):** the long diagram plus a plain-language explanation of local-only operation and what is optional. **Download (`/download`):** real release block (version, size, SHA-256) or "Coming soon" with email updates; requirements list; install steps; "What is not included". **Security (`/security`):** what stays local, what (optionally) syncs, how credentials are stored, honest limits. **Docs (`/docs`):** Docs template. **About (`/about`):** owner details from `site.json`, the reason the product exists, contact, third-party credits. **Roadmap, Changelog:** timeline template. **Legal:** Legal template. **404:** the 3D scene absent, a hairline message and links.

---

## 12. Accessibility (WCAG 2.2 AA minimum)
Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, logical heading order, skip link, visible focus on every control, full keyboard operation (menus, accordions, tabs), `lang="en"`, alt text for every informative image (empty alt for decorative), no text inside images, no information by colour alone (badges carry text and icon), reduced-motion support, forms with labels and error summaries, touch targets ≥ 44 px, zoom to 200% without loss, `prefers-contrast` tolerated. Test with axe and a keyboard-only pass; fix every serious issue.

---

## 13. Responsive rules
- Test widths: 360, 390, 768, 1024, 1280, 1440, 1920, 2560.
- Mobile: single column, 64 px section padding, bottom-safe areas respected, hover effects replaced by tap states, 3D replaced by poster, tables scroll inside their container, menu full-screen.
- Tablet (768–1023): two columns max; pinned sequence becomes a normal stacked list.
- Desktop: full layouts. Large screens: container stays 1200/1440; backgrounds extend.
- No horizontal page scroll at any width. Images never overflow.

---

## 14. Performance budgets (measure; paste numbers into `docs/proof/site/perf.md`)
Lighthouse mobile ≥ 90 (≥ 95 for static content pages) for Performance, Accessibility, Best Practices, SEO. LCP ≤ 2.5 s (target 1.8 s), CLS ≤ 0.05, INP ≤ 200 ms, TBT ≤ 200 ms. JavaScript ≤ 120 KB gzip per page excluding the lazy 3D chunk; CSS ≤ 40 KB gzip; no third-party scripts, trackers or embeds; images and fonts as in sections 3 and 7; HTML fully rendered without JavaScript (the site must read correctly with JS disabled).

---

## 15. SEO and sharing (design-related parts)
Unique `title` (≤ 60 chars) and meta description (≤ 155 chars) per page, one `h1`, canonical URL, Open Graph and Twitter image from the template, sitemap and robots files, JSON-LD `WebSite` and `Organization` only (no fake ratings or software offers), friendly URLs, meaningful link text.

---

## 16. Honesty overlay (design-enforced)
- Status badges come from the feature ledger; the build fails if a page claims something not marked `available`.
- Banned phrases and values (prices, user counts, latency figures, "verified", "guaranteed", tunnel or app URLs, account numbers) fail the content audit.
- Screenshots are checked for private data by a script that flags known patterns (account/ticket numbers, balances) and by a manual review.
- Mock or sample data is always labelled where it appears.

---

## 17. Build order and proof (stop only for the reasons in the master prompt; otherwise continue)
1. Tokens, fonts, icons → proof: contrast table, font payload.
2. Components and a `/styleguide` page (dev only) with every state.
3. Layout templates and navigation.
4. Home page sections 1–11 with real content from the ledger.
5. Remaining pages.
6. Motion layer (GSAP + one smooth-scroll engine) → proof: reduced-motion screenshots, no-JS render.
7. 3D hero → proof: FPS numbers (High/Low/Off), poster fallback, dispose test.
8. Accessibility pass → proof: axe report, keyboard video/steps.
9. Performance pass → proof: Lighthouse reports, bundle sizes.
10. Final review against the anti-AI checklist (section 1) with a yes/no for every rule and a screenshot reference.
**Screenshots (saved to `docs/proof/site/`, named `<page>-<width>.png`):** home, features, how-it-works, download, docs article, legal, 404 at 1920, 1440, 1024, 390.

---

## 18. Definition of done
[ ] Every colour, size, font and motion value comes from a token
[ ] Contrast table passes; fonts load locally; zero external requests besides the host
[ ] Lighthouse and Core Web Vitals within budget
[ ] Page readable and complete with JavaScript off, with WebGL off and with reduced motion
[ ] axe clean; keyboard-only pass done
[ ] No banned phrases, no private data, no outside assets without a licence entry
[ ] Anti-AI checklist completed with evidence
[ ] Risk warning present on every page; every claim matches the ledger
