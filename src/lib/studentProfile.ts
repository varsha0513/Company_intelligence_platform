// ---------------------------------------------------------------------------
// Student Profile — single source of truth for all personalised features
// ---------------------------------------------------------------------------

import type { ParsedResume, AnalysisResult, ChecklistItem } from "./resumeAnalysis";

export interface StudentProfile {
  // Resume data
  parsed: ParsedResume | null;
  analysis: AnalysisResult | null;

  // Derivated fields (extracted for quick access)
  fullName: string;
  email: string;
  phone: string;
  skills: string[];
  education: string[];
  experience: string[];
  certifications: string[];
  achievements: string[];
  links: { github?: string; linkedin?: string; portfolio?: string };
  projectsCount: number;

  // Scores
  overallScore: number;
  atsScore: number;
  placementReadinessScore: number;
  placementReadinessLevel: string;

  // Meta
  uploadedAt: string;
  fileName: string;
}

export function buildStudentProfile(result: AnalysisResult): StudentProfile {
  const p = result.parsed;
  const nameGuess = extractName(p.rawText) || p.meta.fileName.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");

  return {
    parsed: p,
    analysis: result,
    fullName: nameGuess,
    email: extractEmail(p.rawText),
    phone: extractPhone(p.rawText),
    skills: p.skills,
    education: p.education,
    experience: p.experience,
    certifications: p.certifications,
    achievements: p.achievements,
    links: p.links,
    projectsCount: p.projects.length,
    overallScore: result.score,
    atsScore: result.ats.score,
    placementReadinessScore: result.placementReadiness.score,
    placementReadinessLevel: result.placementReadiness.level,
    uploadedAt: p.meta.uploadedAt,
    fileName: p.meta.fileName,
  };
}

function extractName(text: string): string | null {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length > 0) {
    const first = lines[0];
    if (first.length > 2 && first.length < 60 && !first.includes("@") && !first.startsWith("http")) {
      return first;
    }
  }
  return null;
}

function extractEmail(text: string): string {
  const m = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  return m ? m[0] : "";
}

function extractPhone(text: string): string {
  const m = text.match(/[\+]?[\d\s-]{10,15}/);
  return m ? m[0].trim() : "";
}
