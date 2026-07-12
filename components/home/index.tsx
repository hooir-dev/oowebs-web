/**
 * [INPUT]: Depends on Landing.Studio translations, StudioMotion, locale routing, lucide icons, and next/image
 * [OUTPUT]: Exports the dark immersive OO Webs portfolio landing page
 * [POS]: Primary studio conversion surface combining semantic SSR content with motion-driven visual storytelling
 * [PROTOCOL]: Update this header on changes, then check AGENTS.md
 */
import StudioMotion, { StudioRole } from "@/components/home/StudioMotion";
import { Link } from "@/i18n/routing";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";

type Project = {
  name: string;
  category: string;
  summary: string;
  image: string;
};
type Insight = { title: string; category: string; readTime: string };
type Exploration = { label: string; image: string };
type Capability = { value: string; label: string; description: string };
type Service = {
  number: string;
  title: string;
  enTitle: string;
  description: string;
};

const EMAIL = "hello@oowebs.com";
const VIDEO =
  "https://stream.mux.com/Aa02T7oM1wH5Mk5EEVDYhbZ1ChcdhRsS2m1NYyx4Ua1g.m3u8";

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.3em] text-white/45">
      <span className="h-px w-8 bg-white/20" />
      {children}
    </p>
  );
}

function GradientButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      className="group relative inline-flex rounded-full p-[1px] transition-transform duration-300 hover:scale-[1.03]"
    >
      <span className="absolute inset-0 rounded-full bg-gradient-to-r from-[#89aacc] to-[#4e85bf] opacity-60 transition-opacity group-hover:opacity-100" />
      <span className="relative inline-flex min-h-12 items-center gap-3 rounded-full bg-[#0a0a0a] px-6 text-sm text-white">
        {children}
        <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </a>
  );
}

export default async function HomeComponent() {
  const t = await getTranslations("Landing.Studio");
  const locale = await getLocale();
  const targetLocale = locale === "zh" ? "en" : "zh";
  const projects = t.raw("work.items") as Project[];
  const insights = t.raw("insights.items") as Insight[];
  const explorations = t.raw("explorations.items") as Exploration[];
  const capabilities = t.raw("capabilities.items") as Capability[];
  const services = t.raw("services.items") as Service[];

  return (
    <div
      data-studio-home
      className="min-h-screen w-full overflow-clip bg-[#0a0a0a] text-[#f5f5f5] selection:bg-[#89aacc] selection:text-black"
    >
      <style>{`
        body:has([data-studio-home]) button.h-\\[54px\\].w-\\[54px\\] { display:none; }
        [data-floating-nav][data-scrolled] { background:rgba(16,16,16,.82); box-shadow:0 18px 50px rgba(0,0,0,.35); }
        [data-motion-ready="true"] [data-reveal] { opacity:0; transform:translate3d(0,42px,0); transition:opacity .9s cubic-bezier(.22,1,.36,1),transform .9s cubic-bezier(.22,1,.36,1); transition-delay:var(--delay,0ms); }
        [data-motion-ready="true"] [data-reveal][data-revealed="true"] { opacity:1; transform:none; }
        [data-parallax] { transform:translate3d(0,var(--parallax-y,0),0) rotate(var(--rotate,0deg)); will-change:transform; }
        @keyframes oo-marquee { to { transform:translateX(-50%); } }
        @keyframes oo-scroll { from { transform:translateY(-110%); } to { transform:translateY(220%); } }
        .oo-marquee { animation:oo-marquee 32s linear infinite; }
        .oo-scroll { animation:oo-scroll 1.6s ease-in-out infinite; }
        @media(prefers-reduced-motion:reduce){[data-reveal]{opacity:1!important;transform:none!important}.oo-marquee,.oo-scroll{animation:none}[data-parallax]{transform:none!important}}
      `}</style>
      <StudioMotion />

      <nav
        className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 md:pt-6"
        aria-label="Main navigation"
      >
        <div
          data-floating-nav
          className="flex items-center gap-1 rounded-full border border-white/10 bg-[#111]/65 p-2 backdrop-blur-xl transition-all duration-300"
        >
          <a
            href="#home"
            className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-[#89aacc] to-[#4e85bf] p-[1px]"
          >
            <span className="grid size-full place-items-center rounded-full bg-[#080808] font-serif text-[12px] italic">
              OO
            </span>
          </a>
          <span className="mx-1 hidden h-5 w-px bg-white/10 sm:block" />
          <a
            href="#home"
            className="rounded-full bg-white/8 px-3 py-2 text-xs text-white sm:px-4"
          >
            {t("nav.home")}
          </a>
          <a
            href="#work"
            className="rounded-full px-3 py-2 text-xs text-white/50 transition hover:bg-white/8 hover:text-white sm:px-4"
          >
            {t("nav.work")}
          </a>
          <a
            href="#services"
            className="hidden rounded-full px-4 py-2 text-xs text-white/50 transition hover:bg-white/8 hover:text-white sm:block"
          >
            {t("nav.services")}
          </a>
          <span className="mx-1 hidden h-5 w-px bg-white/10 sm:block" />
          <Link
            href="/"
            locale={targetLocale}
            className="rounded-full px-3 py-2 text-xs text-white/50 transition hover:text-white"
          >
            {t("nav.language")}
          </Link>
          <a
            href={`mailto:${EMAIL}`}
            className="rounded-full bg-white px-4 py-2 text-xs font-medium text-black transition hover:bg-[#89aacc]"
          >
            {t("nav.contact")} ↗
          </a>
        </div>
      </nav>

      <main>
        <section
          id="home"
          className="relative grid min-h-screen place-items-center overflow-hidden px-6 py-28 text-center"
        >
          <video
            data-hls-video
            data-hls-source={VIDEO}
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            className="absolute inset-0 size-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-black/35" />
          <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
          <div className="relative z-10 mx-auto max-w-6xl">
            <p
              className="mb-8 text-[10px] uppercase tracking-[0.34em] text-white/50"
              data-reveal
            >
              {t("hero.eyebrow")}
            </p>
            <h1
              className="text-[clamp(3.7rem,9vw,9rem)] font-light leading-[.83] tracking-[-.065em]"
              data-reveal
            >
              {t("hero.titleLine1")}
              <br />
              <span className="font-serif font-normal italic text-white/90">
                {t("hero.titleAccent")}
              </span>
              <br />
              {t("hero.titleLine2")}
            </h1>
            <p className="mt-8 text-sm text-white/55 md:text-base" data-reveal>
              {t("hero.rolePrefix")} <StudioRole /> {t("hero.roleSuffix")}
            </p>
            <p
              className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/50 md:text-base"
              data-reveal
            >
              {t("hero.description")}
            </p>
            <div
              className="mt-10 flex flex-wrap justify-center gap-3"
              data-reveal
            >
              <a
                href={`mailto:${EMAIL}`}
                className="inline-flex min-h-12 items-center gap-3 rounded-full bg-white px-6 text-sm font-medium text-black transition hover:scale-[1.03] hover:bg-[#89aacc]"
              >
                {t("hero.primaryCta")}
                <ArrowUpRight className="size-4" />
              </a>
              <GradientButton href="#work">
                {t("hero.secondaryCta")}
              </GradientButton>
            </div>
          </div>
          <a
            href="#work"
            className="absolute bottom-7 z-10 flex flex-col items-center gap-3 text-[9px] uppercase tracking-[.25em] text-white/40"
          >
            {t("hero.scroll")}
            <span className="relative h-9 w-px overflow-hidden bg-white/15">
              <span className="oo-scroll absolute inset-x-0 h-1/2 bg-white" />
            </span>
          </a>
        </section>

        <section
          id="work"
          className="mx-auto max-w-[1240px] px-5 py-24 md:px-10 md:py-36"
        >
          <div
            className="mb-14 flex items-end justify-between gap-8"
            data-reveal
          >
            <div>
              <Eyebrow>{t("work.eyebrow")}</Eyebrow>
              <h2 className="mt-5 max-w-4xl text-5xl font-light tracking-[-.05em] md:text-7xl">
                {t("work.title")}{" "}
                <span className="font-serif italic text-white/70">
                  {t("work.titleAccent")}
                </span>
              </h2>
              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/45">
                {t("work.description")}
              </p>
            </div>
            <a
              href="#explorations"
              className="hidden shrink-0 text-sm text-white/60 transition hover:text-white md:inline-flex"
            >
              {t("work.viewAll")} ↗
            </a>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
            {projects.map((project, index) => (
              <article
                data-reveal
                key={project.name}
                tabIndex={0}
                className={`group relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#111] ${index % 4 === 0 || index % 4 === 3 ? "md:col-span-7" : "md:col-span-5"}`}
                style={{ "--delay": `${index * 80}ms` } as React.CSSProperties}
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    src={project.image}
                    alt={project.name}
                    fill
                    unoptimized
                    sizes="(max-width:768px) 100vw, 58vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/5 to-transparent" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                  <p className="text-[9px] uppercase tracking-[.25em] text-white/45">
                    {project.category}
                  </p>
                  <h3 className="mt-2 text-2xl font-light md:text-3xl">
                    {project.name}
                  </h3>
                  <p className="mt-3 max-w-md translate-y-0 text-sm leading-relaxed text-white/55 transition-all duration-500 md:translate-y-3 md:text-white/0 md:group-hover:translate-y-0 md:group-hover:text-white/55 md:group-focus-within:translate-y-0 md:group-focus-within:text-white/55">
                    {project.summary}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          id="services"
          className="border-y border-white/8 bg-[#0d0d0d] py-24 md:py-36"
        >
          <div className="mx-auto max-w-[1240px] px-5 md:px-10">
            <div data-reveal>
              <Eyebrow>{t("services.eyebrow")}</Eyebrow>
              <h2 className="mt-5 max-w-4xl text-5xl font-light tracking-[-.05em] md:text-7xl">
                {t("services.title")}{" "}
                <span className="font-serif italic text-white/65">
                  {t("services.titleAccent")}
                </span>
              </h2>
            </div>
            <div className="mt-16 border-t border-white/15">
              {services.map((service) => (
                <article
                  data-reveal
                  key={service.number}
                  className="group grid gap-5 border-b border-white/10 py-8 md:grid-cols-[80px_1fr_1.4fr] md:items-start"
                >
                  <span className="font-serif italic text-[#89aacc]">
                    {service.number}
                  </span>
                  <div>
                    <p className="text-[9px] uppercase tracking-[.22em] text-white/35">
                      {service.enTitle}
                    </p>
                    <h3 className="mt-2 text-2xl font-light">
                      {service.title}
                    </h3>
                  </div>
                  <p className="max-w-xl text-sm leading-relaxed text-white/45 transition group-hover:text-white/65">
                    {service.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1240px] px-5 py-24 md:px-10 md:py-36">
          <div data-reveal>
            <Eyebrow>{t("insights.eyebrow")}</Eyebrow>
            <h2 className="mt-5 text-5xl font-light tracking-[-.05em] md:text-7xl">
              {t("insights.title")}{" "}
              <span className="font-serif italic text-white/65">
                {t("insights.titleAccent")}
              </span>
            </h2>
            <p className="mt-5 max-w-2xl text-sm text-white/45">
              {t("insights.description")}
            </p>
          </div>
          <div className="mt-14 space-y-3">
            {insights.map((item, index) => (
              <article
                data-reveal
                key={item.title}
                className="group flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-white/[.025] p-5 transition hover:bg-white/[.06] sm:flex-row sm:items-center"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/5 font-serif italic text-white/45">
                  0{index + 1}
                </span>
                <div className="flex-1">
                  <p className="text-[9px] uppercase tracking-[.22em] text-[#89aacc]">
                    {item.category}
                  </p>
                  <h3 className="mt-1 text-lg font-light">{item.title}</h3>
                </div>
                <p className="text-xs text-white/35">{item.readTime}</p>
                <ArrowUpRight className="size-4 text-white/30 transition group-hover:rotate-45 group-hover:text-white" />
              </article>
            ))}
          </div>
        </section>

        <section
          id="explorations"
          className="relative min-h-[260vh] border-y border-white/8"
        >
          <div className="sticky top-0 z-10 grid h-screen place-items-center px-6 text-center">
            <div data-reveal>
              <Eyebrow>{t("explorations.eyebrow")}</Eyebrow>
              <h2 className="mx-auto mt-5 max-w-4xl text-5xl font-light tracking-[-.055em] md:text-8xl">
                {t("explorations.title")}{" "}
                <span className="font-serif italic text-white/65">
                  {t("explorations.titleAccent")}
                </span>
              </h2>
              <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-white/40">
                {t("explorations.description")}
              </p>
              <div className="mt-8">
                <GradientButton href={`mailto:${EMAIL}`}>
                  {t("explorations.cta")}
                </GradientButton>
              </div>
            </div>
          </div>
          <div className="pointer-events-none absolute inset-0 z-20 mx-auto max-w-[1280px] px-5">
            {explorations.map((item, index) => {
              const positions = [
                "left-[4%] top-[8%]",
                "right-[3%] top-[18%]",
                "left-[8%] top-[38%]",
                "right-[7%] top-[50%]",
                "left-[3%] top-[68%]",
                "right-[4%] top-[78%]",
              ];
              return (
                <figure
                  data-parallax
                  key={`${item.label}-${index}`}
                  className={`absolute w-[42vw] max-w-[320px] ${positions[index]}`}
                  style={
                    {
                      "--rotate": `${index % 2 ? 4 : -4}deg`,
                    } as React.CSSProperties
                  }
                >
                  <div className="relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-[#111]">
                    <Image
                      src={item.image}
                      alt={item.label}
                      fill
                      unoptimized
                      sizes="320px"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 text-[9px] uppercase tracking-[.2em] text-white/40">
                    0{index + 1} — {item.label}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>

        <section className="mx-auto max-w-[1240px] px-5 py-24 md:px-10 md:py-36">
          <div data-reveal>
            <Eyebrow>{t("capabilities.eyebrow")}</Eyebrow>
            <h2 className="mt-5 max-w-4xl text-5xl font-light tracking-[-.05em] md:text-7xl">
              {t("capabilities.title")}
            </h2>
          </div>
          <div className="mt-16 grid gap-px bg-white/10 md:grid-cols-3">
            {capabilities.map((item) => (
              <article
                data-reveal
                key={item.value}
                className="bg-[#0a0a0a] p-8 md:min-h-72"
              >
                <p className="font-serif text-4xl italic text-white/90 md:text-5xl">
                  {item.value}
                </p>
                <h3 className="mt-8 text-sm font-medium">{item.label}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/40">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative overflow-hidden px-5 pb-8 pt-24 md:px-10 md:pt-36">
        <video
          data-hls-video
          data-hls-deferred
          data-hls-source={VIDEO}
          muted
          loop
          playsInline
          preload="none"
          className="absolute inset-0 size-full -scale-y-100 object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-black/65" />
        <div className="relative z-10">
          <div className="oo-marquee flex w-max border-y border-white/10 py-5">
            <p className="whitespace-nowrap font-serif text-5xl italic text-white/25 md:text-8xl">
              {`${t("footer.marquee")} · `.repeat(8)}
            </p>
            <p className="whitespace-nowrap font-serif text-5xl italic text-white/25 md:text-8xl">
              {`${t("footer.marquee")} · `.repeat(8)}
            </p>
          </div>
          <div className="mx-auto max-w-[1180px] py-24 text-center" data-reveal>
            <p className="text-[10px] uppercase tracking-[.3em] text-white/45">
              {t("footer.eyebrow")}
            </p>
            <h2 className="mx-auto mt-6 max-w-5xl text-6xl font-light leading-[.9] tracking-[-.06em] md:text-9xl">
              {t("footer.title")}{" "}
              <span className="font-serif italic text-white/70">
                {t("footer.titleAccent")}
              </span>
            </h2>
            <p className="mx-auto mt-7 max-w-lg text-sm leading-relaxed text-white/45">
              {t("footer.description")}
            </p>
            <div className="mt-10">
              <GradientButton href={`mailto:${EMAIL}`}>
                {t("footer.cta")}
              </GradientButton>
            </div>
            <p className="mt-5 text-xs text-white/35">
              {t("footer.emailLabel")} · {EMAIL}
            </p>
          </div>
          <div className="mx-auto flex max-w-[1180px] flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/35 sm:flex-row sm:items-center sm:justify-between">
            <p>{t("footer.copyright")}</p>
            <p className="flex items-center gap-2">
              <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
              {t("footer.availability")}
            </p>
            <a
              href="#home"
              className="inline-flex items-center gap-2 text-white/50"
            >
              TOP <ArrowDown className="size-3 rotate-180" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
