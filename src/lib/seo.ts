/**
 * Shared head-tag helpers. The site is English only, so there is exactly one language
 * version of every page. The alternates say that plainly (en and x-default both point
 * at the page itself). They never point at a translation, because none exists.
 */
export const OG_LOCALE = "en_US";

export const META_DESCRIPTION_MAX = 155;

export function pageAlternates(path: string) {
  return { canonical: path, languages: { en: path, "x-default": path } };
}

const ABBREVIATION = /^(?:(?:[A-Za-z]\.)*[A-Za-z]|Mr|Mrs|Ms|Dr|St|No|Inc|Ltd|Co|Corp|Bros|vs|etc)$/;

/** Splits at ". " followed by a capital, but not inside "S.r.l.", "U.S.", "Inc." and similar. */
export function sentencesOf(text: string): string[] {
  const out: string[] = [];
  let start = 0;
  const end = /[.!?]["')\]]*\s+(?=[A-Z0-9"(])/g;
  for (let match = end.exec(text); match; match = end.exec(text)) {
    const sentence = text.slice(start, match.index + match[0].trimEnd().length);
    const word = text.slice(start, match.index).split(/\s+/).pop() || "";
    if (text[match.index] === "." && ABBREVIATION.test(word)) continue;
    out.push(sentence);
    start = match.index + match[0].length;
  }
  if (start < text.length) out.push(text.slice(start));
  return out;
}

/** Longest run of whole sentences that fits. If even the first sentence is too long, cut at a word and end with an ellipsis. */
export function fitDescription(raw: string, max = META_DESCRIPTION_MAX): string {
  const text = raw.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  let out = "";
  for (const sentence of sentencesOf(text)) {
    const next = `${out} ${sentence.trim()}`.trim();
    if (next.length > max) break;
    out = next;
  }
  if (out) return out;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > 40 ? cut.slice(0, space) : cut).replace(/[\s,;:.\-–—]+$/, "")}…`;
}
