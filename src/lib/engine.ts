import * as claude from "./claude";
import { parseJobText } from "./basic/job";
import { parseResumeText } from "./basic/resume";
import { tailorBasic } from "./basic/tailor";
import { readFileText, readPdfText } from "./basic/text";
import type { PickedFile } from "./files";
import type { JobRequirements, ResumeProfile, TailoredResume } from "./schemas";

// Two modes:
// - Smart mode (a Claude API key is saved): Claude reads and rewrites the resume.
// - Basic mode (no key): everything runs on this phone with rule-based reading and keyword matching.

export type Mode = "smart" | "basic";

export function modeOf(apiKey: string | null): Mode {
  return apiKey ? "smart" : "basic";
}

export async function analyzeResume(apiKey: string | null, file: PickedFile): Promise<ResumeProfile> {
  if (apiKey) return claude.analyzeResume(apiKey, file);
  return parseResumeText(await readPdfText(file));
}

export async function analyzeJob(apiKey: string | null, files: PickedFile[]): Promise<JobRequirements> {
  if (apiKey) return claude.analyzeJob(apiKey, files);
  const texts: string[] = [];
  for (const f of files) texts.push(await readFileText(f));
  const text = texts.join("\n");
  if (text.replace(/\s/g, "").length < 20) throw new Error("No text was found in the job ad. Try a clearer photo or a PDF.");
  return parseJobText(text);
}

export function tailorResume(apiKey: string | null, profile: ResumeProfile, job: JobRequirements): Promise<TailoredResume> {
  if (apiKey) return claude.tailorResume(apiKey, profile, job);
  return Promise.resolve(tailorBasic(profile, job));
}
