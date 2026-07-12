/**
 * [INPUT]: Depends on the Chinese and English Landing message files for OO Webs studio content
 * [OUTPUT]: Verifies locale parity and the complete dark portfolio content contract
 * [POS]: Content contract test for components/home, guarding bilingual portfolio structure
 * [PROTOCOL]: Update this header on changes, then check AGENTS.md
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

type JsonRecord = { [key: string]: unknown };

function readMessages(locale: "en" | "zh") {
  const url = new URL(
    `../../i18n/messages/${locale}/Landing.json`,
    import.meta.url,
  );
  return JSON.parse(readFileSync(url, "utf8")) as JsonRecord;
}

function readHomeSource(file: string) {
  return readFileSync(new URL(file, import.meta.url), "utf8");
}

function objectKeys(value: unknown, path = "Studio"): string[] {
  assert.ok(
    value && typeof value === "object" && !Array.isArray(value),
    `${path} must be an object`,
  );

  return Object.entries(value as JsonRecord).flatMap(([key, child]) => {
    const childPath = `${path}.${key}`;
    if (child && typeof child === "object" && !Array.isArray(child)) {
      return [childPath, ...objectKeys(child, childPath)];
    }
    return [childPath];
  });
}

test("Chinese and English Studio messages expose the same content contract", () => {
  const zh = readMessages("zh").Studio;
  const en = readMessages("en").Studio;

  assert.deepEqual(objectKeys(zh), objectKeys(en));
});

test("Studio content contains the agreed dark portfolio sections", () => {
  const expectedSectionKeys = {
    nav: ["home", "work", "services", "contact", "language"],
    loading: ["label", "words"],
    hero: [
      "eyebrow",
      "titleLine1",
      "titleAccent",
      "titleLine2",
      "roles",
      "rolePrefix",
      "roleSuffix",
      "description",
      "primaryCta",
      "secondaryCta",
      "scroll",
    ],
    work: [
      "eyebrow",
      "title",
      "titleAccent",
      "description",
      "viewAll",
      "items",
    ],
    insights: ["eyebrow", "title", "titleAccent", "description", "items"],
    explorations: [
      "eyebrow",
      "title",
      "titleAccent",
      "description",
      "cta",
      "items",
    ],
    capabilities: ["eyebrow", "title", "items"],
    services: ["eyebrow", "title", "titleAccent", "items"],
    footer: [
      "marquee",
      "eyebrow",
      "title",
      "titleAccent",
      "description",
      "cta",
      "emailLabel",
      "availability",
      "copyright",
    ],
  };

  for (const locale of ["zh", "en"] as const) {
    const studio = readMessages(locale).Studio as JsonRecord;
    const loading = studio.loading as { words: unknown[] };
    const hero = studio.hero as { roles: unknown[] };
    const services = studio.services as { items: unknown[] };
    const work = studio.work as { items: unknown[] };
    const insights = studio.insights as { items: unknown[] };
    const explorations = studio.explorations as { items: unknown[] };
    const capabilities = studio.capabilities as { items: unknown[] };
    const footer = studio.footer as { cta: string };

    assert.deepEqual(Object.keys(studio), Object.keys(expectedSectionKeys));
    for (const [section, keys] of Object.entries(expectedSectionKeys)) {
      assert.deepEqual(
        Object.keys(studio[section] as JsonRecord),
        keys,
        `${locale}.${section} must match the agreed schema`,
      );
    }

    assert.ok(loading.words.length > 0, `${locale} must define loading words`);
    assert.ok(
      hero.roles.length >= 4,
      `${locale} must define at least four roles`,
    );
    assert.equal(work.items.length, 4, `${locale} must define four directions`);
    assert.equal(
      insights.items.length,
      4,
      `${locale} must define four insights`,
    );
    assert.equal(
      explorations.items.length,
      6,
      `${locale} must define six explorations`,
    );
    assert.equal(
      capabilities.items.length,
      3,
      `${locale} must define three capabilities`,
    );
    assert.equal(
      services.items.length,
      4,
      `${locale} must define four services`,
    );
    assert.ok(footer.cta.trim(), `${locale} must define a footer CTA`);
  }
});

test("Studio motion layer preserves progressive enhancement and reduced motion", () => {
  const home = readHomeSource("./index.tsx");
  const motion = readHomeSource("./StudioMotion.tsx");

  assert.match(home, /<StudioMotion\s*\/>/);
  assert.match(home, /data-reveal/);
  assert.match(home, /data-parallax/);
  assert.match(home, /data-hls-video/);
  assert.match(motion, /import\("hls\.js"\)/);
  assert.match(motion, /loading\.words/);
  assert.match(motion, /prefers-reduced-motion: reduce/);
  assert.match(motion, /IntersectionObserver/);
  assert.match(motion, /requestAnimationFrame/);
});

test("Studio positions development as software capability rather than a single framework", () => {
  const zhStudio = readMessages("zh").Studio;
  const enStudio = readMessages("en").Studio;
  const zhContent = JSON.stringify(zhStudio);
  const enContent = JSON.stringify(enStudio);

  assert.match(zhContent, /软件开发/);
  assert.match(enContent, /Software Development/);
  assert.doesNotMatch(zhContent, /Next\.js/);
  assert.doesNotMatch(enContent, /Next\.js/);
});

test("Studio review fixes cover media, accessibility, branding, and repository hygiene", () => {
  const home = readHomeSource("./index.tsx");
  const motion = readHomeSource("./StudioMotion.tsx");
  const siteConfig = readHomeSource("../../config/site.ts");
  const gitignore = readHomeSource("../../.gitignore");

  assert.match(home, /data-hls-deferred/);
  assert.match(motion, /useReducedMotion/);
  assert.match(motion, /IntersectionObserver/);
  assert.match(home, /focus-within:text-white\/55/);
  assert.match(home, /translate-y-0[^\n]+text-white\/55/);
  assert.match(home, /md:text-white\/0/);
  assert.match(siteConfig, /software development/i);
  assert.match(gitignore, /^\.agents\/$/m);
});
