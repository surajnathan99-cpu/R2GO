import { z } from "zod";

// Structured data the app stores and exchanges with Claude.

export const ExperienceSchema = z.object({
  title: z.string(),
  company: z.string(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  bullets: z.array(z.string()),
});

export const EducationSchema = z.object({
  degree: z.string(),
  institution: z.string(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  details: z.array(z.string()),
});

export const ProjectSchema = z.object({
  name: z.string(),
  description: z.string(),
  bullets: z.array(z.string()),
});

export const ResumeProfileSchema = z.object({
  fullName: z.string(),
  headline: z.string(),
  email: z.string(),
  phone: z.string(),
  location: z.string(),
  links: z.array(z.string()),
  summary: z.string(),
  skills: z.array(z.string()),
  experience: z.array(ExperienceSchema),
  education: z.array(EducationSchema),
  certifications: z.array(z.string()),
  projects: z.array(ProjectSchema),
  languages: z.array(z.string()),
  awards: z.array(z.string()),
});
export type ResumeProfile = z.infer<typeof ResumeProfileSchema>;

export const JobRequirementsSchema = z.object({
  jobTitle: z.string(),
  company: z.string(),
  location: z.string(),
  summary: z.string(),
  requiredSkills: z.array(z.string()),
  preferredSkills: z.array(z.string()),
  responsibilities: z.array(z.string()),
  qualifications: z.array(z.string()),
  keywords: z.array(z.string()),
});
export type JobRequirements = z.infer<typeof JobRequirementsSchema>;

export const TailoredResumeSchema = z.object({
  resume: ResumeProfileSchema,
  matchedKeywords: z.array(z.string()),
  missingKeywords: z.array(z.string()),
  suggestions: z.array(z.string()),
});
export type TailoredResume = z.infer<typeof TailoredResumeSchema>;

export type StoredResume = {
  profile: ResumeProfile;
  fileName: string;
  updatedAt: string;
};

export type TailoredRecord = {
  id: string;
  createdAt: string;
  job: JobRequirements;
  tailored: TailoredResume;
};
