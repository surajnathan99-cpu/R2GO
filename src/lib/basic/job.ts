import type { JobRequirements } from "../schemas";
import { containsKeyword, norm, uniq } from "./match";
import { CASE_SENSITIVE_TERMS, SKILL_TERMS } from "./skills";

// Basic mode job ad reader: finds sections by common headings and ATS keywords
// from a built-in skill list plus phrases such as "experience in X".
// It only reports text that is in the ad.

type Sec = "about" | "responsibilities" | "requirements" | "preferred" | "other";

const HEADS: [Sec, RegExp][] = [
  ["preferred", /^(nice to have|nice-to-have|preferred( qualifications| skills| requirements)?|bonus( points)?|good to have|it would be (great|nice)|advantage(ous)?|added advantage|pluses|desirable( skills)?)\b/i],
  ["requirements", /^(requirements?|job requirements|minimum requirements|qualifications?|minimum qualifications|required qualifications|required skills|skills( required| and experience| & experience)?|what we('| a)re looking for|what you('ll)? (need|bring)|what you have|who you are|about you|you have|must have|candidate requirements|key requirements|experience( required)?|essential( criteria| skills)?|job specification|competencies)\b/i],
  ["responsibilities", /^(responsibilities|key responsibilities|job responsibilities|duties|job duties|main duties|duties and responsibilities|what you('ll)? do|your role|the role|role( description)?|job description|about the role|job scope|scope of work|day to day|in this role)\b/i],
  ["about", /^(about us|about the company|who we are|company overview|our company|about [A-Z])/i],
  ["other", /^(benefits|what we offer|perks|salary|compensation|how to apply|why join us|equal opportunity)\b/i],
];

const BULLET_RE = /^\s*[•●▪■◦○◆♦►▸\-–—*·➢✓✔]\s*/;
const TITLE_WORDS = /\b(engineer|developer|manager|analyst|specialist|officer|executive|assistant|designer|consultant|coordinator|lead|director|technician|administrator|admin|accountant|nurse|teacher|lecturer|intern|internship|associate|representative|supervisor|architect|scientist|clerk|operator|cashier|driver|chef|cook|agent|advisor|adviser|planner|programmer|tester|writer|editor|marketer|recruiter|head|vp|president|trainee|graduate|controller|auditor|buyer|merchandiser|therapist|pharmacist|doctor|attendant|receptionist|secretary|technologist|strategist|producer)\b/i;
const COMPANY_RE = /\b(sdn\.? bhd\.?|bhd\.?|pte\.? ltd\.?|ltd\.?|limited|inc\.?|llc|corp\.?|corporation|gmbh|plc|co\.|company|group|holdings|technologies|solutions)\b/i;
const PHRASE_RE = /\b(?:experience (?:with|in|using)|knowledge of|proficien(?:t|cy) (?:in|with)|familiar(?:ity)? with|expertise in|skilled in|skills in|understanding of|background in|exposure to|certified in|degree in|diploma in|working knowledge of|hands-on experience (?:with|in))\s+([^.;:\n]{2,120})/gi;
const STOP_PHRASE = /^(the|a|an|our|your|their|this|that|any|all|one|other|various|field|area|industry|years?)$|\b(related|relevant|similar|equivalent)\b/i;

function headOf(line: string): Sec | null {
  if (BULLET_RE.test(line)) return null;
  // "Requirements:" or "Requirements: 3 years of ..." -> look at the part before the colon.
  const t = line.split(":")[0].replace(/[\-–—]+\s*$/, "").trim();
  if (t.length > 50 || t.split(/\s+/).length > 7) return null;
  for (const [s, re] of HEADS) if (re.test(t) && (s === "about" || re.exec(t)![0].length === t.length)) return s;
  return null;
}

function clean(line: string): string {
  return line.replace(BULLET_RE, "").replace(/\s+/g, " ").trim();
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Built-in skill terms found in the text, spelled as in the skill list. */
export function findSkillTerms(text: string): string[] {
  const n = norm(text);
  return SKILL_TERMS.filter((t) =>
    CASE_SENSITIVE_TERMS.has(t)
      ? new RegExp("(^|[^A-Za-z0-9+#])" + escapeRe(t) + "(?![A-Za-z0-9+#])").test(text)
      : containsKeyword(n, t),
  );
}

/** Phrases after "experience in", "knowledge of" etc., split into items. */
function findPhrases(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(PHRASE_RE)) {
    const items = m[1]
      .replace(/\s+(?:is|are|will be|would be|preferred|required|an advantage|a plus|is a plus|is an advantage)\b.*$/i, "")
      .replace(/\b(e\.g\.|i\.e\.|such as|including|like)\b/gi, ",")
      .split(/\s*(?:,|\/|\band\b|\bor\b|&|\(|\))\s*/i);
    for (let it of items) {
      it = it.replace(/^(at least|strong|good|solid|basic|advanced|excellent|proven|deep|sound|the|a|an)\s+/i, "").replace(/[.\s]+$/, "").trim();
      const words = it.split(/\s+/).filter(Boolean);
      if (words.length >= 1 && words.length <= 4 && it.length >= 2 && !STOP_PHRASE.test(it) && !/^\d/.test(it)) out.push(it);
    }
  }
  return out;
}

export function parseJobText(text: string): JobRequirements {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const sec: Record<Sec, string[]> = { about: [], responsibilities: [], requirements: [], preferred: [], other: [] };
  const intro: string[] = [];
  let cur: Sec | null = null;
  for (const l of lines) {
    const h = headOf(l);
    if (h) {
      cur = h;
      // "Requirements: 3 years of ..." keeps the text after the heading.
      const after = l.replace(/^[^:]{1,50}:\s*/, "");
      if (after !== l && after.trim()) sec[h].push(after);
      continue;
    }
    if (cur) sec[cur].push(l);
    else intro.push(l);
  }

  const label = (re: RegExp) => {
    for (const l of lines) {
      const m = l.match(re);
      if (m && m[1].trim()) return clean(m[1]).slice(0, 80);
    }
    return "";
  };

  const jobTitle =
    label(/^(?:job title|position|role|vacancy|title)\s*[:\-–]\s*(.+)$/i) ||
    clean(intro.find((l) => l.length <= 70 && TITLE_WORDS.test(l) && !COMPANY_RE.test(l)) ?? lines.find((l) => l.length <= 70 && TITLE_WORDS.test(l)) ?? "");
  const company =
    label(/^(?:company|employer|organi[sz]ation|hiring company)\s*[:\-–]\s*(.+)$/i) ||
    clean(lines.find((l) => l.length <= 60 && COMPANY_RE.test(l) && !TITLE_WORDS.test(l)) ?? "");
  const location = label(/^(?:location|work location|based in|job location|place of work)\s*[:\-–]\s*(.+)$/i);

  const summaryLine = [...intro, ...sec.about].map(clean).find((l) => l.length >= 60);
  const summary = summaryLine ? summaryLine.slice(0, 400) : "";

  const asItems = (ls: string[]) => {
    const out: string[] = [];
    for (const l of ls) {
      const c = clean(l);
      if (!c) continue;
      // Wrapped line: continue the previous item.
      if (out.length && !BULLET_RE.test(l) && /^[a-z(]/.test(c)) out[out.length - 1] += " " + c;
      else out.push(c);
    }
    return out;
  };
  const responsibilities = asItems(sec.responsibilities);
  const qualifications = asItems(sec.requirements);
  const preferred = asItems(sec.preferred);

  const reqText = qualifications.join("\n") || text;
  const prefText = preferred.join("\n");
  const preferredSkills = prefText ? uniq([...findSkillTerms(prefText), ...findPhrases(prefText)]) : [];
  const prefNorm = new Set(preferredSkills.map((p) => norm(p).trim()));
  const requiredSkills = uniq([...findSkillTerms(reqText), ...findPhrases(reqText)]).filter((k) => !prefNorm.has(norm(k).trim()));

  const all = uniq([
    ...(jobTitle ? [jobTitle] : []),
    ...requiredSkills,
    ...preferredSkills,
    ...findSkillTerms(text),
  ]);
  // "Communication skills" adds nothing when "Communication" is already a keyword.
  const have = new Set(all.map((k) => norm(k).trim()));
  const dropSkillsSuffix = (k: string) => !(/ skills$/.test(norm(k).trim()) && have.has(norm(k).trim().replace(/ skills$/, "")));
  const keywords = all.filter(dropSkillsSuffix);

  return { jobTitle, company, location, summary, requiredSkills: requiredSkills.filter(dropSkillsSuffix), preferredSkills: preferredSkills.filter(dropSkillsSuffix), responsibilities, qualifications: [...qualifications, ...preferred], keywords };
}
