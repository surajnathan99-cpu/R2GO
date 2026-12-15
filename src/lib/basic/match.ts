// Keyword matching helpers for Basic mode. Pure functions, no device APIs.

/** Lowercase, keep letters/digits and the symbols used in skill names (+ # .), drop sentence punctuation. */
export function norm(s: string): string {
  return (" " + s.toLowerCase() + " ")
    .replace(/[‘’]/g, "'")
    .replace(/[^a-z0-9+#.'\s]/g, " ")
    .replace(/\.(?=\s)/g, " ") // full stop at a word end
    .replace(/'s\b/g, "")
    .replace(/'/g, "")
    .replace(/\s+/g, " ");
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function variants(kw: string): string[] {
  const k = norm(kw).trim();
  if (!k) return [];
  const out = new Set([k]);
  if (k.length > 3 && k.endsWith("s") && !k.endsWith("ss")) out.add(k.slice(0, -1));
  else if (!/[+#.]$/.test(k)) out.add(k + "s");
  return [...out];
}

/** True if the keyword appears in the (already normalized) text as whole words. */
export function containsKeyword(normText: string, kw: string): boolean {
  return variants(kw).some((v) => new RegExp("(^|\\s)" + escapeRe(v) + "(?=\\s|$)").test(normText));
}

/** Number of keywords from the list that appear in the text. */
export function hitCount(text: string, keywords: string[]): number {
  const t = norm(text);
  return keywords.filter((k) => containsKeyword(t, k)).length;
}

/** Unique by normalized form, keeping the first spelling. */
export function uniq(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const i of items) {
    const t = i.trim();
    const k = norm(t).trim();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(t);
  }
  return out;
}

/** Stable sort: higher score first, original order otherwise. */
export function sortByScore<T>(items: T[], score: (t: T) => number): T[] {
  return items
    .map((t, i) => ({ t, i, s: score(t) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.t);
}
