import type { JobRequirements, ResumeProfile, TailoredResume } from "../schemas";
import { containsKeyword, norm, sortByScore, uniq } from "./match";

// Basic mode tailoring. It never rewrites or invents content. It:
// - checks which job keywords already appear somewhere in the resume,
// - lists matched keywords in Skills using the job ad's spelling (ATS exact match),
// - puts the most relevant skills, bullets and projects first,
// - sets the headline to the job title only when the resume already shows that title.

function profileText(p: ResumeProfile): string {
  return [
    p.headline, p.summary, ...p.skills, ...p.certifications, ...p.languages, ...p.awards,
    ...p.experience.flatMap((e) => [e.title, e.company, ...e.bullets]),
    ...p.education.flatMap((e) => [e.degree, e.institution, ...e.details]),
    ...p.projects.flatMap((x) => [x.name, x.description, ...x.bullets]),
  ].join("\n");
}

const STOP = new Set(["and", "or", "of", "the", "a", "an", "for", "in", "to", "with", "at"]);

function titleWords(t: string): string[] {
  return norm(t).trim().split(" ").filter((w) => w && !STOP.has(w));
}

/** The resume shows this title if a past/present title or headline contains all its main words. */
function resumeHasTitle(p: ResumeProfile, jobTitle: string): boolean {
  const words = titleWords(jobTitle);
  if (!words.length) return false;
  return [p.headline, ...p.experience.map((e) => e.title)].some((t) => {
    const have = new Set(titleWords(t));
    return words.every((w) => have.has(w) || have.has(w + "s") || have.has(w.replace(/s$/, "")));
  });
}

export function tailorBasic(profile: ResumeProfile, job: JobRequirements): TailoredResume {
  const keywords = uniq([...job.requiredSkills, ...job.preferredSkills, ...job.keywords]);
  const text = norm(profileText(profile));
  const matchedKeywords = keywords.filter((k) => containsKeyword(text, k));
  const missingKeywords = keywords.filter((k) => !containsKeyword(text, k));
  const required = new Set(job.requiredSkills.map((k) => norm(k).trim()));
  const weight = (k: string) => (required.has(norm(k).trim()) ? 2 : 1);
  const score = (s: string) => matchedKeywords.reduce((n, k) => n + (containsKeyword(norm(s), k) ? weight(k) : 0), 0);

  // Skills: matched job keywords the resume already shows (job spelling), then existing skills by relevance.
  const titleNorm = norm(job.jobTitle).trim();
  const skillKeywords = matchedKeywords.filter((k) => norm(k).trim() !== titleNorm);
  const skills = uniq([...sortByScore(skillKeywords, weight), ...sortByScore(profile.skills, score)]);

  const experience = profile.experience.map((e) => ({ ...e, bullets: sortByScore(e.bullets, score) }));
  const projects = sortByScore(
    profile.projects.map((x) => ({ ...x, bullets: sortByScore(x.bullets, score) })),
    (x) => score([x.name, x.description, ...x.bullets].join("\n")),
  );

  const headline = job.jobTitle && resumeHasTitle(profile, job.jobTitle) ? job.jobTitle : profile.headline || profile.experience[0]?.title || "";

  // Summary: keep the candidate's own words; add a "Key skills" line made only of matched keywords.
  let summary = profile.summary;
  if (!summary && profile.experience[0]) {
    const e = profile.experience[0];
    summary = [e.title, e.company && `at ${e.company}`].filter(Boolean).join(" ") + ".";
  }
  const top = skillKeywords.slice(0, 8);
  if (top.length) summary = (summary ? summary.replace(/\s*$/, "") + (/[.!?]$/.test(summary.trim()) ? " " : ". ") : "") + `Key skills: ${top.join(", ")}.`;

  const total = keywords.length;
  const suggestions: string[] = [];
  if (total) suggestions.push(`${matchedKeywords.length} of ${total} job keywords (${Math.round((matchedKeywords.length / total) * 100)}%) appear in your resume.`);
  else suggestions.push("No keywords were found in the job ad. Type the key skills from the ad in the box above and create the resume again.");
  const missingSkills = missingKeywords.filter((k) => norm(k).trim() !== titleNorm);
  if (missingSkills.length) suggestions.push(`Add these only if you really have them: ${missingSkills.slice(0, 10).join(", ")}.`);
  if (job.jobTitle && headline !== job.jobTitle) suggestions.push(`Your resume does not show the title "${job.jobTitle}", so your own headline was kept.`);
  suggestions.push("Basic mode reorders your own content and does not reword it. Add a Claude API key in Settings for rewritten bullets (Smart mode).");

  return {
    resume: { ...profile, headline, summary, skills, experience, projects },
    matchedKeywords,
    missingKeywords,
    suggestions,
  };
}

