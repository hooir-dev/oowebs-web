# OO Webs Studio Implementation Plan

> **For Codex:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the template homepage with a Chinese-first bilingual landing page for OO Webs Studio that converts B2B visitors into qualified project enquiries.

**Architecture:** Render the locale-root homepage as a server component backed by `next-intl` messages and keep it outside the template's basic-layout route group. The homepage owns its navigation, project showcase, service narrative, FAQ, contact CTA, and footer, so it never executes database-backed template chrome.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, next-intl, lucide-react, next/image.

---

### Task 1: Define the bilingual content contract

**Files:**

- Modify: `i18n/messages/zh/Landing.json`
- Modify: `i18n/messages/en/Landing.json`
- Modify: `i18n/messages/zh/common.json`
- Modify: `i18n/messages/en/common.json`
- Modify: `config/site.ts`

**Steps:**

1. Add matching `Landing.Studio` content trees for navigation, hero, problems, services, work, process, about, FAQ, CTA, and footer.
2. Use Chinese B2B language as the primary editorial source and write natural English rather than literal translations.
3. Avoid invented clients, testimonials, biographies, prices, and performance claims.
4. Update home metadata and the global site identity to OO Webs and `https://oowebs.com`.
5. Parse all JSON files and run TypeScript checking.

### Task 2: Verify the homepage contract fails before implementation

**Files:**

- Create: `components/home/studio-content.test.ts`

**Steps:**

1. Write a Node test that imports both locale files and verifies the Studio trees have identical structural keys, four services, three projects, and non-empty conversion CTAs.
2. Run `pnpm exec tsx --test components/home/studio-content.test.ts` before adding the content and confirm the missing Studio contract fails.
3. Add the bilingual content from Task 1.
4. Run the test again and confirm it passes.

### Task 3: Build the editorial studio homepage

**Files:**

- Modify: `components/home/index.tsx`

**Steps:**

1. Add the required L3 INPUT/OUTPUT/POS header.
2. Render a semantic single-page layout with sections for hero, client pain, services, selected work, process, studio model, FAQ, and contact.
3. Use `getTranslations("Landing.Studio")`, typed translation arrays, locale-aware links, and `next/image` for remote project previews.
4. Use a warm paper palette, ink typography, orange-red accents, subtle grids, oversized editorial headings, and restrained CSS motion.
5. Ensure keyboard focus, reduced-motion behavior, descriptive alt text, responsive layouts, and valid heading hierarchy.

### Task 4: Isolate the homepage route and synchronize documentation

**Files:**

- Move: `app/[locale]/(basic-layout)/page.tsx` to `app/[locale]/page.tsx`
- Create: `app/[locale]/(basic-layout)/AGENTS.md`
- Create: `components/home/AGENTS.md`

**Steps:**

1. Place the locale-root homepage outside basic-layout so the template Header/Footer and their database session lookup never execute for `/`.
2. Add or update L3 contracts on changed business files.
3. Add complete L2 member rosters for both touched modules and verify parent links.
4. Confirm L1 needs no update because no top-level module or technology changed.

### Task 5: Verify behavior and visual quality

**Files:**

- Verify all files above.

**Steps:**

1. Run `pnpm exec tsx --test components/home/studio-content.test.ts` and require zero failures.
2. Run `pnpm run lint` and fix every TypeScript error.
3. Run `pnpm run build` and require a successful production build.
4. Launch the site, inspect `/zh` and `/en` at desktop and mobile widths, and confirm language links, anchors, images, hierarchy, overflow, and focus states.
5. Re-read changed files, inspect `git diff --check`, and confirm L1/L2/L3 documentation remains isomorphic with the implementation.
