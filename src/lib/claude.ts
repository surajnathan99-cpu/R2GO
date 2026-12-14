import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import {
  JobRequirementsSchema,
  ResumeProfileSchema,
  TailoredResumeSchema,
  type JobRequirements,
  type ResumeProfile,
  type TailoredResume,
} from "./schemas";

const MODEL = "claude-opus-5-5";

export type InputFile = {
  base64: string;
  mediaType: "application/pdf" | "image/jpeg" | "image/png" | "image/gif" | "image/webp";
};

function client(apiKey: string) {
  // The key belongs to the user and is entered on their own phone.
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
}

function fileBlock(f: InputFile): Anthropic.Beta.BetaContentBlockParam {
  if (f.mediaType === "application/pdf") {
    return { type: "document", source: { type: "base64", media_type: "application/pdf", data: f.base64 } };
  }
  return { type: "image", source: { type: "base64", media_type: f.mediaType, data: f.base64 } };
}

async function ask<T extends z.ZodType>(
  apiKey: string,
  schema: T,
  system: string,
  content: Anthropic.Beta.BetaContentBlockParam[],
  effort: "medium" | "high",
): Promise<z.infer<T>> {
  try {
    const res = await client(apiKey).beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system,
      messages: [{ role: "user", content }],
      output_config: { effort, format: betaZodOutputFormat(schema) },
    });
    if (res.stop_reason === "refusal") throw new Error("Claude declined this request. Try a different file.");
    if (res.stop_reason === "max_tokens") throw new Error("The answer was too long to finish. Try a shorter document.");
    if (!res.parsed_output) throw new Error("Claude's answer could not be read. Please try again.");
    return res.parsed_output as z.infer<T>;
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) throw new Error("Your Claude API key was rejected. Check it in Settings.");
    if (e instanceof Anthropic.RateLimitError) throw new Error("Claude API rate limit reached. Wait a minute and try again.");
    if (e instanceof Anthropic.APIConnectionError) throw new Error("No connection to the Claude API. Check your internet.");
    if (e instanceof Anthropic.APIError) throw new Error(`Claude API error (${e.status ?? "?"}): ${e.message}`);
    throw e;
  }
}

export function analyzeResume(apiKey: string, pdf: InputFile): Promise<ResumeProfile> {
  return ask(
    apiKey,
    ResumeProfileSchema,
    "You extract resume content into structured data. Copy facts exactly as written in the resume. " +
      "Never invent or infer facts that are not in the document. Use an empty string or empty list when a field is missing. " +
      "Keep each achievement as its own bullet.",
    [fileBlock(pdf), { type: "text", text: "Extract every detail of this resume." }],
    "medium",
  );
}

export function analyzeJob(apiKey: string, files: InputFile[]): Promise<JobRequirements> {
  return ask(
    apiKey,
    JobRequirementsSchema,
    "You read job vacancy postings (photos, screenshots or PDFs) and extract the hiring requirements. " +
      "Only report what the posting states. Use an empty string or empty list when something is not stated. " +
      "In keywords, list the exact skill, tool, certification and role terms an applicant tracking system (ATS) would match on, as written in the posting.",
    [...files.map(fileBlock), { type: "text", text: "Extract the requirements of this job vacancy." }],
    "medium",
  );
}

export function tailorResume(apiKey: string, profile: ResumeProfile, job: JobRequirements): Promise<TailoredResume> {
  return ask(
    apiKey,
    TailoredResumeSchema,
    "You are an expert resume writer who tailors resumes so they pass applicant tracking systems (ATS) and read well to recruiters.\n" +
      "Rules:\n" +
      "- Use only facts from the candidate's resume. Never invent employers, titles, dates, degrees, certifications, metrics or skills.\n" +
      "- Rephrase and reorder existing content so it uses the job posting's exact keywords wherever the candidate's real experience supports them.\n" +
      "- Write a 2-4 sentence summary aimed at this role. Set headline to the target job title if the candidate's experience fits it, otherwise their current title.\n" +
      "- Put the most relevant skills first. Remove skills and bullets that add nothing for this role only if the resume stays complete.\n" +
      "- Start bullets with strong action verbs. Keep each bullet to one or two lines. Keep numbers that appear in the original.\n" +
      "- Keep experience in reverse chronological order and keep all dates.\n" +
      "- matchedKeywords: posting keywords the tailored resume now contains. missingKeywords: posting keywords the candidate's resume gives no evidence for. " +
      "suggestions: short, honest tips for the candidate (for example, skills to add only if they truly have them).",
    [
      {
        type: "text",
        text:
          "<candidate_resume>\n" + JSON.stringify(profile) + "\n</candidate_resume>\n\n" +
          "<job_requirements>\n" + JSON.stringify(job) + "\n</job_requirements>\n\n" +
          "Produce the tailored ATS-friendly resume.",
      },
    ],
    "high",
  );
}
