/**
 * [INPUT]: Depends on components/home for the complete OO Webs landing-page composition
 * [OUTPUT]: Exports the locale-root studio homepage route
 * [POS]: Root public route outside basic-layout, intentionally independent from template authentication chrome
 * [PROTOCOL]: Update this header on changes, then check AGENTS.md
 */
import HomeComponent from "@/components/home";

export default function Home() {
  return <HomeComponent />;
}
