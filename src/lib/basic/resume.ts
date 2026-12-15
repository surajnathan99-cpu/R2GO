import type { ResumeProfile } from "../schemas";

// Basic mode resume reader: splits resume text into sections by common headings.
// It copies text exactly as written and never adds facts. Layouts it does not
// recognise end up in the summary, so nothing is lost.

type Section = "summary" | "skills" | "experience" | "education" | "certifications" | "projects" | "languages" | "awards" | "other";

const HEADINGS: [Section, string[]][] = [
  ["summary", ["summary", "professional summary", "career summary", "profile", "professional profile", "personal profile", "career profile", "objective", "career objective", "about me", "about", "overview"]],
  ["skills", ["skills", "key skills", "technical skills", "core skills", "skills and abilities", "skills & abilities", "core competencies", "competencies", "areas of expertise", "expertise", "technologies", "tools", "skills summary", "technical proficiencies", "it skills", "computer skills"]],
  ["experience", ["experience", "work experience", "professional experience", "employment", "employment history", "work history", "career history", "relevant experience", "professional background", "internships", "internship", "experience and internships"]],
  ["education", ["education", "academic background", "academic qualifications", "qualifications", "education and training", "education & training", "educational background"]],
  ["certifications", ["certifications", "certification", "certificates", "licenses", "licenses and certifications", "licences", "certifications and licenses", "professional certifications", "training", "courses"]],
  ["projects", ["projects", "key projects", "personal projects", "academic projects", "selected projects"]],
  ["languages", ["languages", "language", "language skills"]],
  ["awards", ["awards", "honors", "honours", "achievements", "awards and achievements", "honors and awards", "accomplishments"]],
  ["other", ["references", "interests", "hobbies", "volunteer", "volunteering", "volunteer experience", "activities", "extracurricular activities", "publications", "personal details", "personal information", "declaration", "additional information", "contact", "contact details", "contact information"]],
];

const HEADING_MAP = new Map<string, Section>();
for (const [sec, names] of HEADINGS) for (const n of names) HEADING_MAP.set(n, sec);

const BULLET_RE = /^\s*[•●▪■◦○◆♦►▸\-–—*·➢✓✔]\s*/;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE_RE = /(\+?\d[\d\s().-]{7,}\d)/;
const LINK_RE = /((?:https?:\/\/|www\.)\S+|(?:linkedin\.com|github\.com|gitlab\.com|behance\.net|dribbble\.com)\/\S+)/gi;
const MONTH = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?";
const DATE = `(?:${MONTH}\\s*,?\\s*\\d{4}|\\d{1,2}[/.]\\d{4}|\\d{4})`;
const DATE_RANGE_RE = new RegExp(`(${DATE})\\s*(?:-|–|—|to|until|till)\\s*(${DATE}|present|current|now|today|ongoing|date)`, "i");
const SINGLE_DATE_RE = new RegExp(`(?:^|[\\s(|,])(${DATE})(?:[\\s)|,]|$)`, "i");
const DEGREE_RE = /\b(bachelor|master|b\.?\s?sc|m\.?\s?sc|b\.?\s?a\b|m\.?\s?a\b|b\.?\s?eng|m\.?\s?eng|b\.?\s?tech|m\.?\s?tech|b\.?\s?com|mba|phd|ph\.d|doctor|diploma|degree|associate|certificate|spm|stpm|a-levels?|o-levels?|gcse|high school|secondary school|hsc|ssc|foundation)\b/i;
const SCHOOL_RE = /\b(university|universiti|college|kolej|institute|institut|school|academy|polytechnic|politeknik|campus)\b/i;

function headingOf(line: string): Section | null {
  const t = line.replace(/[:|]+\s*$/, "").replace(/\s+/g, " ").trim().toLowerCase();
  if (t.length > 40) return null;
  return HEADING_MAP.get(t) ?? null;
}

function clean(line: string): string {
  return line.replace(BULLET_RE, "").replace(/\s+/g, " ").trim();
}

function isBullet(line: string): boolean {
  return BULLET_RE.test(line);
}

function splitList(lines: string[]): string[] {
  return lines
    .flatMap((l) => clean(l).replace(/^[^:]{1,30}:\s*/, (m) => (m.length < 30 ? "" : m)).split(/\s*[,;|•●▪·]\s*|\s{3,}/))
    .map((x) => x.replace(/\.$/, "").trim())
    .filter((x) => x.length > 0 && x.length <= 60);
}

/** Join wrapped lines: a line that starts in lower case continues the previous one. */
function joinWrapped(lines: string[]): string[] {
  const out: string[] = [];
  for (const l of lines) {
    const prev = out[out.length - 1];
    if (prev !== undefined && !isBullet(l) && /^[a-z(]/.test(l.trim()) && !headingOf(l)) out[out.length - 1] = prev + " " + l.trim();
    else out.push(l);
  }
  return out;
}

function takeDates(line: string): { rest: string; start: string; end: string } | null {
  const m = line.match(DATE_RANGE_RE);
  if (m) {
    const rest = line.replace(m[0], " ").replace(/[()|,–—-]\s*$/g, "").replace(/\s*[()|]\s*/g, " ").replace(/\s+/g, " ").trim().replace(/[,|–—-]$/, "").trim();
    return { rest, start: m[1], end: m[2] };
  }
  return null;
}

function splitTitleCompany(line: string): { title: string; company: string } {
  const parts = line.split(/\s+(?:at|@)\s+|\s*[|–—]\s*|\s+-\s+|,\s+/).map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) return { title: parts[0], company: parts.slice(1).join(", ") };
  return { title: line, company: "" };
}

function parseExperience(lines: string[]): ResumeProfile["experience"] {
  const out: ResumeProfile["experience"] = [];
  let cur: ResumeProfile["experience"][number] | null = null;
  const start = () => {
    cur = { title: "", company: "", location: "", startDate: "", endDate: "", bullets: [] };
    out.push(cur);
    return cur;
  };
  for (const raw of joinWrapped(lines)) {
    const line = clean(raw);
    if (!line) continue;
    const d = takeDates(line);
    if (isBullet(raw) || (cur && (cur as { bullets: string[] }).bullets.length > 0 && !d && line.length > 70)) {
      (cur ?? start()).bullets.push(line);
      continue;
    }
    let c = cur as ResumeProfile["experience"][number] | null;
    if (d) {
      if (!c || c.startDate || c.bullets.length) c = start();
      c.startDate = d.start;
      c.endDate = d.end;
      if (d.rest) {
        const tc = splitTitleCompany(d.rest);
        if (!c.title) { c.title = tc.title; if (!c.company) c.company = tc.company; }
        else if (!c.company) c.company = d.rest;
      }
      continue;
    }
    if (!c || c.bullets.length || (c.title && c.company)) {
      // A long sentence right after a header is a description: keep it as a bullet.
      if (c && c.title && c.company && !c.bullets.length && line.length > 70) { c.bullets.push(line); continue; }
      c = start();
    }
    if (!c.title) {
      const tc = splitTitleCompany(line);
      c.title = tc.title;
      c.company = tc.company;
    } else if (!c.company) c.company = line;
    else if (!c.location) c.location = line;
  }
  return out.filter((e) => e.title || e.bullets.length);
}

function parseEducation(lines: string[]): ResumeProfile["education"] {
  const out: ResumeProfile["education"] = [];
  let cur: ResumeProfile["education"][number] | null = null;
  const start = () => {
    cur = { degree: "", institution: "", location: "", startDate: "", endDate: "", details: [] };
    out.push(cur);
    return cur;
  };
  for (const raw of joinWrapped(lines)) {
    let line = clean(raw);
    if (!line) continue;
    let c = cur as ResumeProfile["education"][number] | null;
    const d = takeDates(line);
    if (d) {
      if (!c || c.startDate) c = start();
      c.startDate = d.start;
      c.endDate = d.end;
      line = d.rest;
      if (!line) continue;
    } else if (!isBullet(raw)) {
      const single = line.match(SINGLE_DATE_RE);
      if (single && line.replace(single[1], "").replace(/[\s(),|–—-]/g, "").length > 0) {
        if (!c) c = start();
        if (!c.endDate) { c.endDate = single[1]; line = line.replace(single[1], "").replace(/\(\s*\)|[,|–—-]\s*$/g, "").trim(); }
      } else if (single) {
        if (!c) c = start();
        if (!c.endDate) { c.endDate = single[1]; continue; }
      }
    }
    const isDeg = DEGREE_RE.test(line);
    const isSchool = SCHOOL_RE.test(line);
    if (!isBullet(raw) && (isDeg || isSchool)) {
      if (!c || (isDeg && c.degree) || (isSchool && !isDeg && c.institution)) c = start();
      if (isDeg && !c.degree) {
        const parts = line.split(/\s*[|–—,]\s*|\s+-\s+|\s+at\s+/).filter(Boolean);
        const schoolPart = parts.find((p) => SCHOOL_RE.test(p) && !DEGREE_RE.test(p));
        c.degree = schoolPart ? parts.filter((p) => p !== schoolPart).join(", ") : line;
        if (schoolPart && !c.institution) c.institution = schoolPart;
      } else if (!c.institution) c.institution = line;
      else c.details.push(line);
      continue;
    }
    (c ?? start()).details.push(line);
  }
  return out.filter((e) => e.degree || e.institution);
}

function parseProjects(lines: string[]): ResumeProfile["projects"] {
  const out: ResumeProfile["projects"] = [];
  let cur: ResumeProfile["projects"][number] | null = null;
  for (const raw of joinWrapped(lines)) {
    const line = clean(raw);
    if (!line) continue;
    if (isBullet(raw) && cur) cur.bullets.push(line);
    else if (!cur || cur.bullets.length || cur.description || line.length <= 70) {
      if (cur && !cur.bullets.length && !cur.description && line.length > 70) { cur.description = line; continue; }
      cur = { name: line, description: "", bullets: [] };
      out.push(cur);
    } else cur.description = line;
  }
  return out;
}

export function parseResumeText(text: string): ResumeProfile {
  const lines = text.split(/\r?\n/).map((l) => l.replace(/\s+$/, "")).filter((l) => l.trim().length > 0);
  const profile: ResumeProfile = {
    fullName: "", headline: "", email: "", phone: "", location: "", links: [], summary: "", skills: [], experience: [],
    education: [], certifications: [], projects: [], languages: [], awards: [],
  };

  const sections: Record<Section, string[]> = { summary: [], skills: [], experience: [], education: [], certifications: [], projects: [], languages: [], awards: [], other: [] };
  const header: string[] = [];
  let current: Section | null = null;
  for (const l of lines) {
    const h = headingOf(l);
    if (h) { current = h; continue; }
    if (current) sections[current].push(l);
    else header.push(l);
  }

  // Contact details can be anywhere; read them from the whole text.
  profile.email = text.match(EMAIL_RE)?.[0] ?? "";
  const textNoEmail = text.replace(EMAIL_RE, " ");
  const links = (textNoEmail.match(LINK_RE) ?? []).map((l) => l.replace(/[),.;]+$/, ""));
  profile.links = [...new Set(links)];
  const phone = textNoEmail.replace(LINK_RE, " ").replace(new RegExp(DATE_RANGE_RE.source, "gi"), " ").match(PHONE_RE)?.[1] ?? "";
  profile.phone = phone.replace(/\D/g, "").length >= 8 ? phone.trim() : "";

  // Name, headline and location come from the lines above the first heading.
  const isContact = (l: string) =>
    EMAIL_RE.test(l) || new RegExp(LINK_RE.source, "i").test(l) || (!!profile.phone && l.includes(profile.phone));
  const headerText: string[] = [];
  for (const raw of header) {
    const l = clean(raw);
    if (!profile.fullName && !isContact(l) && /^[\p{L}][\p{L} .'-]{2,48}$/u.test(l) && l.split(/\s+/).length <= 5) { profile.fullName = l; continue; }
    if (isContact(l)) {
      // "Kuala Lumpur, Malaysia | +60 ... | name@mail.com": keep a leftover place name as location.
      if (!profile.location) {
        const rest = l.split(/\s*[|•·]\s*/).filter((p) => p && !isContact(p) && /^[\p{L} ,.'-]{3,50}$/u.test(p) && !/\d/.test(p));
        if (rest.length) profile.location = rest[0].trim();
      }
      continue;
    }
    if (profile.fullName && !profile.headline && l.length <= 80 && !/[.!?]$/.test(l)) { profile.headline = l; continue; }
    if (!profile.location && l.length <= 50 && /,/.test(l) && !/\d{3,}/.test(l)) { profile.location = l; continue; }
    headerText.push(l);
  }

  profile.summary = joinWrapped(sections.summary).map(clean).join(" ").trim();
  if (!profile.summary && headerText.length) profile.summary = headerText.join(" ");
  profile.skills = [...new Set(splitList(sections.skills))];
  profile.experience = parseExperience(sections.experience);
  profile.education = parseEducation(sections.education);
  profile.certifications = joinWrapped(sections.certifications).map(clean).filter(Boolean);
  profile.projects = parseProjects(sections.projects);
  profile.languages = [...new Set(splitList(sections.languages))];
  profile.awards = joinWrapped(sections.awards).map(clean).filter(Boolean);

  // Nothing recognised at all: keep the text so the user can still see it.
  const found = profile.skills.length + profile.experience.length + profile.education.length;
  if (!found && !profile.summary) profile.summary = lines.slice(header.length ? 0 : 0, 40).map(clean).join(" ").slice(0, 2000);
  return profile;
}
