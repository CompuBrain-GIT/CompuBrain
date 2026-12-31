// Turns an HTML page into clean, structured text for the assistant.
import * as cheerio from "cheerio";

const ALWAYS_REMOVE = "script,style,noscript,svg,iframe,template,form,canvas,video,audio,object,embed";
const CHROME = "nav,header,footer,aside,[role=navigation],[role=banner],[role=contentinfo],[aria-hidden=true],.menu,.nav,.navbar,.footer,.header,.cookie,#cookie-notice";
const MIN_MAIN_CHARS = 300;

function toText($, root) {
  root.find("h1,h2,h3,h4").each((_, el) => { $(el).prepend("## "); });
  root.find("h1,h2,h3,h4,h5,h6,p,li,tr,div,section,article,br,dt,dd,blockquote,figcaption").each((_, el) => {
    $(el).prepend("\n").append("\n");
  });
  root.find("td,th").each((_, el) => { $(el).append(" | "); });
  return root
    .text()
    .replace(/[ \t\u00a0]+/g, " ")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && l !== "##" && l !== "|")
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
}

export function extract(html, url) {
  const $ = cheerio.load(html);
  const title = ($("meta[property='og:title']").attr("content") || $("title").first().text() || url).trim().slice(0, 300);
  const description = ($("meta[name='description']").attr("content") || $("meta[property='og:description']").attr("content") || "").trim().slice(0, 500);
  const links = $("a[href]").map((_, a) => $(a).attr("href")).get();
  const canonical = $("link[rel='canonical']").attr("href") || "";
  $(ALWAYS_REMOVE).remove();

  // Strict pass: main content without site chrome. If that leaves almost nothing (hero-only home pages,
  // themes that put content in <header> or <aside>), fall back to the whole body without nav/footer only.
  const strict = cheerio.load($.html());
  strict(CHROME).remove();
  const sRoot = strict("main").length ? strict("main") : strict("article").length ? strict("article") : strict("body");
  let text = toText(strict, sRoot);
  if (text.length < MIN_MAIN_CHARS) {
    const loose = cheerio.load($.html());
    loose("nav,footer,[role=navigation],.cookie,#cookie-notice").remove();
    const lText = toText(loose, loose("body"));
    if (lText.length > text.length) text = lText;
  }
  return { title, description, text, links, canonical };
}

/**
 * Removes lines repeated on most pages (footer calls to action, product grids, cookie text) so they don't crowd
 * out real content. Each repeated line is kept once, on the first page it appears on (usually the home page).
 */
export function stripBoilerplate(pages, { minPages = 6, share = 0.6 } = {}) {
  if (pages.length < minPages) return { pages, removed: 0 };
  const count = new Map();
  for (const p of pages) for (const line of new Set(p.text.split("\n"))) if (line.length >= 20) count.set(line, (count.get(line) || 0) + 1);
  const repeated = new Set([...count].filter(([, n]) => n / pages.length >= share).map(([l]) => l));
  if (!repeated.size) return { pages, removed: 0 };
  const kept = new Set();
  let removed = 0;
  const out = pages.map((p) => {
    const lines = p.text.split("\n").filter((line) => {
      if (!repeated.has(line)) return true;
      if (!kept.has(line)) { kept.add(line); return true; }
      removed++;
      return false;
    });
    return { ...p, text: lines.join("\n").replace(/\n{3,}/g, "\n\n") };
  });
  return { pages: out, removed };
}
