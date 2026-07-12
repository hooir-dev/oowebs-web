# OO Webs Dark Portfolio Implementation Plan

> **For Codex:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rebuild the OO Webs homepage as a Chinese-first bilingual dark portfolio that demonstrates digital product strategy, software development, SEO, and GEO capability without presenting concept work as real client work.

**Architecture:** Keep the homepage server-rendered and translation-driven in `components/home/index.tsx`, with Chinese and English sharing one strict `Landing.Studio` schema. Isolate progressive enhancement in `StudioMotion.tsx`; HTML content remains complete without JavaScript, while motion respects reduced-motion preferences.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, next-intl, Tailwind CSS, native IntersectionObserver and requestAnimationFrame APIs, Node test runner with tsx.

---

### Task 1: Lock the bilingual content contract with TDD

**Files:**

- Modify: `components/home/studio-content.test.ts`
- Modify: `i18n/messages/zh/Landing.json`
- Modify: `i18n/messages/en/Landing.json`

**Step 1: Write the failing test**

Require identical Chinese and English `Studio` key paths, at least four hero roles, four work directions, four insights, six visual explorations, three capabilities, four services, and a footer contact CTA.

**Step 2: Run test to verify it fails**

Run: `pnpm exec tsx --test components/home/studio-content.test.ts`

Expected: FAIL because the previous `Studio` object has no `loading.words` or dark-portfolio sections.

**Step 3: Write the minimal bilingual content**

Replace only the `Landing.Studio` objects. Use Chinese-first B2B and global-brand language, label all work and imagery as capability directions or concepts, and avoid unsupported client names, metrics, years, and outcomes.

**Step 4: Run test to verify it passes**

Run: `pnpm exec tsx --test components/home/studio-content.test.ts`

Expected: PASS with 3 tests and 0 failures.

### Task 2: Build the dark portfolio page

**Files:**

- Modify: `components/home/index.tsx`

**Step 1: Render the page skeleton**

Create semantic sections for navigation, loader, hero, capability directions, insights, visual explorations, capabilities, services, and contact footer. Read all visible copy and repeatable items from `Landing.Studio`.

**Step 2: Establish the visual system**

Use a near-black canvas, warm white typography, restrained lime accents, oversized editorial headings, fine dividers, generous negative space, and responsive grids. Preserve accessible contrast, visible focus states, and useful image alternative text.

**Step 3: Verify content integration**

Run: `pnpm exec tsx --test components/home/studio-content.test.ts`

Expected: PASS; the page includes `StudioMotion` plus the progressive-enhancement data hooks required by the motion contract.

### Task 3: Add immersive progressive motion

**Files:**

- Modify: `components/home/StudioMotion.tsx`
- Test: `components/home/studio-content.test.ts`

**Step 1: Preserve the motion contract test**

Keep assertions for `prefers-reduced-motion: reduce`, `IntersectionObserver`, and `requestAnimationFrame`, so performance and accessibility remain architectural requirements.

**Step 2: Implement the motion layer**

Add a short loading sequence, staggered hero typography, role rotation, scroll progress, section reveals, media parallax, pointer spotlights, and restrained hover responses. Limit continuous animation work to animation frames, prefer transforms and opacity, and remove listeners and observers on cleanup.

**Step 3: Verify reduced motion**

When reduced motion is requested, skip the loader and looping movement, reveal content immediately, and keep navigation and CTAs fully functional.

**Step 4: Run the focused test**

Run: `pnpm exec tsx --test components/home/studio-content.test.ts`

Expected: PASS with 3 tests and 0 failures.

### Task 4: Synchronize documentation and verify the experience

**Files:**

- Modify: `components/home/AGENTS.md`
- Create: `docs/plans/2026-07-12-oo-webs-dark-portfolio.md`

**Step 1: Synchronize the L2 map**

Describe `index.tsx` as the dark portfolio composition and `StudioMotion.tsx` as the immersive, accessible motion controller.

**Step 2: Run mandatory static verification**

Run: `pnpm run lint`

Expected: TypeScript completes with no errors.

**Step 3: Verify desktop presentation**

Open `/zh` at 1440×900. Confirm the loader exits, hero remains readable, work media crops correctly, every section reveals, navigation anchors work, and no horizontal overflow appears.

**Step 4: Verify mobile presentation**

Open `/zh` at 375×812. Confirm typography wraps intentionally, cards become a readable single-column flow, motion does not obstruct scrolling, tap targets remain usable, and no horizontal overflow appears.

**Step 5: Verify English and reduced motion**

Open `/en`, compare section parity with `/zh`, then emulate `prefers-reduced-motion: reduce` and confirm the complete page is immediately readable and usable.

**Step 6: Record evidence**

Save desktop and mobile screenshots, note the focused test and lint output, and report any environment-only build blocker separately from homepage correctness.
