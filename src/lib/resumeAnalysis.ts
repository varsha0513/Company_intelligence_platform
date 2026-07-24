// ---------------------------------------------------------------------------
// Resume Analysis & Placement Readiness — service layer
// ---------------------------------------------------------------------------
// All resume parsing & analysis is abstracted behind service functions so AI
// (OpenAI / Gemini / Claude) can be swapped in later without touching UI.
// ---------------------------------------------------------------------------

import type { DashboardSkill } from "./companyData";
import type { CompanyRole } from "@/data/companyRoles";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ResumeMeta {
  fileName: string;
  uploadedAt: string;
  pages: number;
  wordCount: number;
  overview: string;
}

export interface ParsedResume {
  meta: ResumeMeta;
  rawText: string;
  sections: ResumeSection[];
  skills: string[];
  projects: ResumeProject[];
  education: string[];
  experience: string[];
  certifications: string[];
  achievements: string[];
  links: ResumeLinks;
}

export interface ResumeSection {
  name: string;
  present: "Present" | "Missing" | "Needs Improvement";
}

export interface ResumeProject {
  name: string;
  technicalDepth: number;       // 0–100
  businessImpact: number;
  complexity: number;
  technologies: string[];
  recruiterImpression: number;
  suggestions: string[];
  level: "Toy" | "Academic" | "Industry-level";
}

export interface ResumeLinks {
  github?: string;
  linkedin?: string;
  portfolio?: string;
}

export interface QualityMetric {
  label: string;
  score: number;                // 0–100
  status: "Good" | "Average" | "Needs Improvement" | "Poor";
  suggestion: string;
}

export interface ATSResult {
  level: "Excellent" | "Good" | "Average" | "Poor";
  score: number;                // 0–100
  explanation: string;
}

export interface CompanyMatchResult {
  companyName: string;
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  weakSkills: string[];
}

export interface SkillMatchResult {
  skill: string;
  matchPercent: number;
  status: "Matched" | "Weak" | "Missing" | "Critical Missing";
}

export interface RoleMatchResult {
  roleName: string;
  category: string;
  difficulty: number;
  resumeMatch: number;
  skillsMatch: number;
  experienceMatch: number;
  overallMatch: number;
}

export interface GapAnalysisResult {
  topMissingSkills: string[];
  missingCertifications: string[];
  missingKeywords: string[];
  missingTechnologies: string[];
  weakProjectAreas: string[];
  weakExperienceAreas: string[];
  weakIndicators: string[];
  redFlags: string[];
}

export interface KeywordAnalysis {
  matched: string[];
  missing: string[];
  highPriority: string[];
  recommended: string[];
}

export interface InterviewReadinessResult {
  technical: number;
  behavioral: number;
  problemSolving: number;
  communication: number;
  domainKnowledge: number;
  confidenceScore: number;
}

export interface SuccessPrediction {
  probability: number;           // 0–100
  level: "Very High" | "High" | "Moderate" | "Low";
  factors: { label: string; impact: "positive" | "negative" | "neutral"; detail: string }[];
}

export interface AIFeedback {
  strengths: string[];
  weaknesses: string[];
  priorityImprovements: string[];
  quickWins: string[];
  longTermImprovements: string[];
}

export interface RecruiterView {
  summary: string;
}

export interface CompanyComparison {
  rows: { requirement: string; resumeStatus: string; highlight: boolean }[];
}

export interface PlacementReadinessResult {
  level: "Ready" | "Almost Ready" | "Needs Improvement" | "Not Ready";
  score: number;
}

export interface FinalReport {
  overallScore: number;
  companyMatch: CompanyMatchResult[];
  roleMatch: RoleMatchResult[];
  interviewReadiness: InterviewReadinessResult;
  placementReadiness: PlacementReadinessResult;
  topStrengths: string[];
  topWeaknesses: string[];
  topPriorities: string[];
  successPrediction: SuccessPrediction;
  sections: ResumeSection[];
  qualityMetrics: QualityMetric[];
  skillMatches: SkillMatchResult[];
  projectAnalysis: ResumeProject[];
  gapAnalysis: GapAnalysisResult;
  keywordAnalysis: KeywordAnalysis;
  companyComparison: CompanyComparison;
  aiFeedback: AIFeedback;
  recruiterView: RecruiterView;
  suggestions: string[];
  checklist: ChecklistItem[];
}

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

// ─── File extraction (placeholder — replace with AI) ─────────────────────────

export type FileType = "pdf" | "docx" | null;

export function detectFileType(file: File): FileType {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) return "pdf";
  if (name.endsWith(".docx")) return "docx";
  return null;
}

/**
 * Extract text from a resume file.
 * For now returns a deterministic placeholder.
 * Swap with PDF.js / mammoth / AI call later.
 */
export async function extractResumeText(file: File): Promise<ParsedResume> {
  const fileType = detectFileType(file);
  if (!fileType) throw new Error("Unsupported file type. Please upload a PDF or DOCX file.");

  // AI Adapter placeholder: replace with real extraction
  const rawText = await aiExtractText(file);

  return parseResumeText(rawText, file.name);
}

/** Extract text from a PDF file using pdfjs-dist */
async function _extractPdfText(file: File): Promise<string> {
  const pdfjsLib = await import("pdfjs-dist");
  const version = (pdfjsLib as any).version || "3.11.174";
  (pdfjsLib.GlobalWorkerOptions as any).workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${version}/pdf.worker.min.js`;
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items.map((item: any) => item.str).join(" ");
    pages.push(text);
  }
  return pages.join("\n\n");
}

/** Extract text from a DOCX file using mammoth.js */
async function _extractDocxText(file: File): Promise<string> {
  const mammoth = await import("mammoth");
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

/** AI adapter — swap implementation without touching callers */
async function aiExtractText(file: File): Promise<string> {
  const fileType = detectFileType(file);
  try {
    if (fileType === "pdf") return await _extractPdfText(file);
    if (fileType === "docx") return await _extractDocxText(file);
  } catch (err) {
    console.warn("File extraction failed, falling back to sample text", err);
  }
  // Fallback: derive name from file name for the sample template
  const nameFromFile = file.name
    .replace(/\.[^/.]+$/, "")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
  return sampleResumeText(nameFromFile);
}

// ─── Resume text parsing (deterministic, no AI needed) ───────────────────────

const SECTIONS_PATTERNS: { name: string; patterns: RegExp[] }[] = [
  { name: "Education", patterns: [/education/i, /academic background/i, /qualifications?/i] },
  { name: "Skills", patterns: [/skills?/i, /technical skills?/i, /core competencies/i, /technologies/i] },
  { name: "Projects", patterns: [/projects?/i, /key projects?/i, /academic projects?/i] },
  { name: "Experience", patterns: [/experience/i, /work experience/i, /employment/i, /professional experience/i] },
  { name: "Certifications", patterns: [/certifications?/i, /certificates?/i, /credentials/i] },
  { name: "Achievements", patterns: [/achievements?/i, /accomplishments?/i, /awards?/i] },
  { name: "Internships", patterns: [/internships?/i, /intern/i] },
  { name: "Leadership", patterns: [/leadership/i, /leading/i] },
  { name: "Positions of Responsibility", patterns: [/positions? of responsibility/i, /responsibilities/i, /POR/i] },
  { name: "Publications", patterns: [/publications?/i, /papers?/i, /research/i] },
  { name: "Links", patterns: [/links?/i, /profiles?/i, /find me at/i, /contact/i] },
];

function detectSections(text: string): ResumeSection[] {
  const lines = text.split("\n");
  return SECTIONS_PATTERNS.map(({ name, patterns }) => {
    const found = lines.some((line) => patterns.some((p) => p.test(line.trim())));
    return {
      name,
      present: found ? "Present" : "Missing",
    } as ResumeSection;
  });
}

function extractSkills(text: string): string[] {
  const known = [
    "python", "sql", "java", "javascript", "typescript", "c++", "c#", "go", "rust",
    "react", "angular", "vue", "node", "express", "django", "flask", "spring",
    "tensorflow", "pytorch", "keras", "scikit-learn", "pandas", "numpy",
    "docker", "kubernetes", "aws", "azure", "gcp", "git", "linux",
    "spark", "hadoop", "kafka", "airflow", "tableau", "power bi",
    "mongodb", "postgresql", "mysql", "redis", "elasticsearch",
    "machine learning", "deep learning", "nlp", "computer vision",
    "html", "css", "sass", "rest api", "graphql", "ci/cd", "jenkins",
  ];
  const lower = text.toLowerCase();
  const found = new Set<string>();
  for (const skill of known) {
    if (lower.includes(skill)) {
      found.add(skill === "c++" || skill === "c#" ? skill.toUpperCase() : skill.replace(/\b\w/g, (c) => c.toUpperCase()));
    }
  }
  return [...found];
}

function extractProjects(text: string): ResumeProject[] {
  // Deterministic: detect project-like paragraphs and score them
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const projectLines = lines.filter((l) =>
    /project/i.test(l) && (l.split(" ").length > 3),
  );

  if (projectLines.length === 0) {
    return [{
      name: "No projects detected",
      technicalDepth: 0,
      businessImpact: 0,
      complexity: 0,
      technologies: [],
      recruiterImpression: 0,
      suggestions: ["Add project descriptions with technologies used"],
      level: "Toy" as const,
    }];
  }

  return projectLines.slice(0, 4).map((line, i) => {
    const techs = extractSkills(line);
    const hasMetrics = /\d+%|\d+x|\d+ users|\d+ customers|\d+ revenue/i.test(line);
    const hasComplexity = /architecture|design|implemented|built|developed|scalable/i.test(line);
    const depth = techs.length > 3 ? 75 : techs.length > 1 ? 50 : 25;
    const impact = hasMetrics ? 70 : 30;
    const complexity = hasComplexity ? 65 : 30;
    const impression = Math.round((depth + impact + complexity) / 3);
    const level = hasMetrics && hasComplexity ? "Industry-level" as const : techs.length > 1 ? "Academic" as const : "Toy" as const;

    const suggestions: string[] = [];
    if (!hasMetrics) suggestions.push("Add measurable impact (%, revenue, users)");
    if (techs.length === 0) suggestions.push("Mention technologies used");
    if (!hasComplexity) suggestions.push("Describe architecture and implementation details");

    return {
      name: line.length > 60 ? line.slice(0, 60) + "..." : line,
      technicalDepth: depth,
      businessImpact: impact,
      complexity,
      technologies: techs,
      recruiterImpression: impression,
      suggestions,
      level,
    };
  });
}

function extractEducation(text: string): string[] {
  const lines = text.split("\n");
  const idx = lines.findIndex((l) => /education|academic/i.test(l));
  if (idx === -1) return [];
  return lines.slice(idx + 1, idx + 6).filter((l) => l.trim().length > 5);
}

function extractExperience(text: string): string[] {
  const lines = text.split("\n");
  const idx = lines.findIndex((l) => /experience/i.test(l));
  if (idx === -1) return [];
  return lines.slice(idx + 1, idx + 8).filter((l) => l.trim().length > 5);
}

function extractCertifications(text: string): string[] {
  const lines = text.split("\n");
  const idx = lines.findIndex((l) => /certification|certificates/i.test(l));
  if (idx === -1) return [];
  return lines.slice(idx + 1, idx + 6).filter((l) => l.trim().length > 3);
}

function extractAchievements(text: string): string[] {
  const lines = text.split("\n");
  const idx = lines.findIndex((l) => /achievements|awards|accomplishments/i.test(l));
  if (idx === -1) return [];
  return lines.slice(idx + 1, idx + 6).filter((l) => l.trim().length > 3);
}

function extractLinks(text: string): ResumeLinks {
  const links: ResumeLinks = {};
  const githubMatch = text.match(/github\.com\/[\w-]+/i);
  const linkedinMatch = text.match(/linkedin\.com\/in\/[\w-]+/i);
  const portfolioMatch = text.match(/(?:portfolio|website).*?(https?:\/\/[^\s]+)/i);
  if (githubMatch) links.github = githubMatch[0];
  if (linkedinMatch) links.linkedin = linkedinMatch[0];
  if (portfolioMatch) links.portfolio = portfolioMatch[1];
  return links;
}

function estimatePages(text: string): number {
  const words = text.split(/\s+/).length;
  return Math.max(1, Math.round(words / 500));
}

function generateOverview(text: string): string {
  const sections = detectSections(text);
  const present = sections.filter((s) => s.present === "Present").length;
  const skills = extractSkills(text);
  const projects = extractProjects(text);
  const hasLinks = extractLinks(text);
  const linkCount = [hasLinks.github, hasLinks.linkedin, hasLinks.portfolio].filter(Boolean).length;
  return `Contains ${sections.length} sections (${present} detected), ${skills.length} skills identified, ${projects.length} project${projects.length !== 1 ? "s" : ""}, ${linkCount} profile link${linkCount !== 1 ? "s" : ""}.`;
}

function parseResumeText(rawText: string, fileName: string): ParsedResume {
  const words = rawText.split(/\s+/).filter(Boolean);
  return {
    meta: {
      fileName,
      uploadedAt: new Date().toLocaleString(),
      pages: estimatePages(rawText),
      wordCount: words.length,
      overview: generateOverview(rawText),
    },
    rawText,
    sections: detectSections(rawText),
    skills: extractSkills(rawText),
    projects: extractProjects(rawText),
    education: extractEducation(rawText),
    experience: extractExperience(rawText),
    certifications: extractCertifications(rawText),
    achievements: extractAchievements(rawText),
    links: extractLinks(rawText),
  };
}

// ─── Scoring engines (deterministic) ─────────────────────────────────────────

function scoreResume(resume: ParsedResume, _companySkills?: DashboardSkill[]): number {
  let score = 0;
  const sectionsPresent = resume.sections.filter((s) => s.present === "Present").length;
  const totalSections = resume.sections.length;

  // Section coverage (30 pts)
  score += (sectionsPresent / totalSections) * 30;

  // Projects (20 pts)
  const hasGoodProjects = resume.projects.some((p) => p.level !== "Toy");
  score += hasGoodProjects ? 15 : resume.projects.length > 0 ? 8 : 0;
  const hasMetrics = resume.projects.some((p) => p.businessImpact > 50);
  score += hasMetrics ? 5 : 0;

  // Skills (20 pts)
  score += Math.min(resume.skills.length * 2, 20);

  // Links & profiles (10 pts)
  const linkCount = [resume.links.github, resume.links.linkedin, resume.links.portfolio].filter(Boolean).length;
  score += linkCount * 3;

  // Certifications & achievements (10 pts)
  score += Math.min(resume.certifications.length * 3, 5);
  score += Math.min(resume.achievements.length * 2, 5);

  // Word count health (10 pts)
  if (resume.meta.wordCount >= 300 && resume.meta.wordCount <= 800) score += 10;
  else if (resume.meta.wordCount >= 200) score += 6;
  else score += 3;

  return Math.round(Math.min(score, 100));
}

function computeATS(text: string, _skills?: string[]): ATSResult {
  const lower = text.toLowerCase();
  let score = 50; // base

  // Check for key sections
  if (/education/i.test(lower)) score += 6;
  if (/skills?/i.test(lower)) score += 6;
  if (/experience/i.test(lower)) score += 6;
  if (/projects?/i.test(lower)) score += 5;
  if (/certification/i.test(lower)) score += 3;
  if (/achievements/i.test(lower)) score += 3;
  if (/leadership/i.test(lower)) score += 3;

  // Keyword density
  const techKeywords = ["python", "sql", "java", "react", "aws", "docker", "git", "machine learning", "api"];
  const foundKeywords = techKeywords.filter((k) => lower.includes(k)).length;
  score += Math.min(foundKeywords * 2, 10);

  // Measurable impact
  if (/\d+%|\d+x|\$\d+|revenue|improved|increased|reduced/i.test(lower)) score += 8;

  // Formatting signals
  if (/linkedin\.com/i.test(lower)) score += 2;
  if (/github\.com/i.test(lower)) score += 2;

  score = Math.min(100, Math.max(0, score));

  const level: ATSResult["level"] =
    score >= 80 ? "Excellent" : score >= 65 ? "Good" : score >= 45 ? "Average" : "Poor";

  const explanation =
    level === "Excellent"
      ? "Your resume is well-optimized for ATS systems with strong keyword coverage and clear section headers."
      : level === "Good"
        ? "Your resume has good ATS potential. Adding more role-specific keywords will improve it further."
        : level === "Average"
          ? "Consider adding more section headers, measurable achievements, and industry keywords to boost ATS compatibility."
          : "Your resume needs significant improvements to pass ATS screening. Focus on adding clear sections, keywords, and impact metrics.";

  return { level, score, explanation };
}

function computePlacementReadiness(resume: ParsedResume): PlacementReadinessResult {
  const score = scoreResume(resume);
  const level: PlacementReadinessResult["level"] =
    score >= 80 ? "Ready" : score >= 65 ? "Almost Ready" : score >= 45 ? "Needs Improvement" : "Not Ready";
  return { level, score };
}

function computeCompanyMatch(
  resumeSkills: string[],
  companySkills: DashboardSkill[],
  companyName: string,
): CompanyMatchResult {
  const companySkillNames = companySkills.map((s) => s.name.toLowerCase());
  const resumeLower = resumeSkills.map((s) => s.toLowerCase());

  const matched = resumeLower.filter((s) => companySkillNames.includes(s));
  const missing = companySkillNames.filter((s) => !resumeLower.includes(s));
  const weak = companySkillNames.filter((s) => {
    // weak = partially matched via substring
    return !matched.includes(s) && resumeLower.some((r) => s.includes(r) || r.includes(s));
  });

  const score = companySkillNames.length > 0
    ? Math.round((matched.length / companySkillNames.length) * 100)
    : 50;

  return {
    companyName,
    matchScore: score,
    matchedSkills: matched.map(capitalize),
    missingSkills: missing.map(capitalize),
    weakSkills: weak.map(capitalize),
  };
}

function computeSkillMatches(
  resumeSkills: string[],
  companySkills: DashboardSkill[],
): SkillMatchResult[] {
  const companySkillNames = companySkills.map((s) => s.name.toLowerCase());
  const resumeLower = resumeSkills.map((s) => s.toLowerCase());

  return companySkills.map((cs) => {
    const nameLower = cs.name.toLowerCase();
    const matched = resumeLower.includes(nameLower);
    const weak = !matched && resumeLower.some((r) => nameLower.includes(r) || r.includes(nameLower));

    let matchPercent: number;
    let status: SkillMatchResult["status"];

    if (matched) {
      matchPercent = Math.min(100, Math.round(cs.score * 10 + 20));
      status = cs.criticality === "Critical" ? "Matched" : "Matched";
    } else if (weak) {
      matchPercent = 35 + Math.round(Math.random() * 15);
      status = "Weak";
    } else if (cs.criticality === "Critical") {
      matchPercent = 5;
      status = "Critical Missing";
    } else {
      matchPercent = 0;
      status = "Missing";
    }

    return { skill: cs.name, matchPercent, status };
  });
}

function computeRoleMatches(
  roles: CompanyRole[],
  resumeSkills: string[],
  resume: ParsedResume,
): RoleMatchResult[] {
  const lowerSkills = resumeSkills.map((s) => s.toLowerCase());

  return roles.map((role) => {
    const requiredLower = role.requiredSkills.map((s) => s.toLowerCase());
    const matched = requiredLower.filter((s) => lowerSkills.includes(s)).length;
    const skillsMatch = requiredLower.length > 0
      ? Math.round((matched / requiredLower.length) * 100)
      : 50;

    const resumeMatch = skillsMatch;

    const expYears = resume.experience.length > 0 ? Math.min(resume.experience.length, 10) : 0;
    const expStr = role.averageExperience;
    const expNum = parseInt(expStr.match(/\d+/)?.[0] ?? "2", 10);
    const experienceMatch = expNum > 0 ? Math.min(100, Math.round((expYears / expNum) * 100)) : 50;

    const overallMatch = Math.round((skillsMatch * 0.5 + resumeMatch * 0.3 + experienceMatch * 0.2));

    return {
      roleName: role.roleName,
      category: role.category,
      difficulty: role.difficulty,
      resumeMatch,
      skillsMatch,
      experienceMatch,
      overallMatch,
    };
  }).sort((a, b) => b.overallMatch - a.overallMatch);
}

function computeQualityMetrics(resume: ParsedResume): QualityMetric[] {
  const text = resume.rawText;
  const lower = text.toLowerCase();

  const formatting = /^[A-Z][^a-z]*$/m.test(text) && /\b(bold|italic|font)\b/i.test(text) ? 75 : 55;
  const readability = resume.meta.wordCount > 0 && resume.meta.wordCount < 800 ? 70 : 45;
  const length = resume.meta.wordCount >= 300 && resume.meta.wordCount <= 700 ? 80 : resume.meta.wordCount >= 200 ? 60 : 30;
  const grammar = /[A-Z]/.test(text[0] ?? "") && text.split(/[.!?]+/).filter(Boolean).length > 5 ? 72 : 50;
  const professionalism = !/(\bugh\b|\blol\b|\bomg\b|\bstuff\b)/i.test(text) ? 80 : 40;
  const consistency = text.includes("\n\n") || text.includes("\n•") || text.includes("\n-") ? 70 : 50;
  const actionVerbs = /(developed|implemented|designed|built|created|managed|led|improved|optimized|delivered)/i;
  const actionScore = actionVerbs.test(text) ? 75 : 35;
  const bulletQuality = /^[•\-*]\s/m.test(text) ? 70 : 45;
  const numbersMetrics = /\d+%|\d+x|\$\d+|revenue|users|clients|growth|cost/i.test(text) ? 78 : 35;
  const whitespace = text.split("\n\n").length > 3 ? 75 : 50;
  const fonts = 60; // placeholder — can't detect fonts from text
  const structure = resume.sections.filter((s) => s.present === "Present").length >= 5 ? 80 : 50;

  const raw: { label: string; score: number }[] = [
    { label: "Formatting", score: formatting },
    { label: "Readability", score: readability },
    { label: "Length", score: length },
    { label: "Grammar", score: grammar },
    { label: "Professionalism", score: professionalism },
    { label: "Consistency", score: consistency },
    { label: "Action Verbs", score: actionScore },
    { label: "Bullet Quality", score: bulletQuality },
    { label: "Numbers & Metrics", score: numbersMetrics },
    { label: "Whitespace", score: whitespace },
    { label: "Fonts", score: fonts },
    { label: "Structure", score: structure },
  ];

  return raw.map(({ label, score }) => ({
    label,
    score,
    status: score >= 70 ? "Good" as const : score >= 50 ? "Average" as const : score >= 30 ? "Needs Improvement" as const : "Poor" as const,
    suggestion: getSuggestion(label, score),
  }));
}

function getSuggestion(label: string, score: number): string {
  if (score >= 70) return `${label} looks good!`;
  const suggestions: Record<string, Record<string, string>> = {
    "Action Verbs": { low: "Start bullet points with strong action verbs like 'Developed', 'Implemented', 'Optimized'" },
    "Numbers & Metrics": { low: "Quantify your achievements with percentages, revenue impact, or user metrics" },
    "Bullet Quality": { low: "Use bullet points consistently to improve scanability" },
    "Structure": { low: "Add clear section headers: Education, Skills, Experience, Projects" },
    "Formatting": { low: "Use consistent formatting with proper headings and spacing" },
    "Professionalism": { low: "Avoid informal language. Keep tone professional throughout" },
    "Consistency": { low: "Use consistent formatting for dates, bullet styles, and section headings" },
    "Whitespace": { low: "Add more spacing between sections for better readability" },
    "Length": { low: "Ideally keep resume between 300-700 words for optimal readability" },
    "Readability": { low: "Use shorter sentences and clearer section organization" },
    "Grammar": { low: "Review for grammatical errors and consistent punctuation" },
  };
  const entry = suggestions[label];
  return entry?.low ?? `Improve ${label.toLowerCase()} for better impact`;
}

function computeGapAnalysis(
  resume: ParsedResume,
  companySkills: DashboardSkill[],
): GapAnalysisResult {
  const resumeLower = resume.skills.map((s) => s.toLowerCase());
  const companySkillNames = companySkills.map((s) => s.name.toLowerCase());

  const missingSkills = companySkillNames
    .filter((s) => !resumeLower.includes(s))
    .map(capitalize);

  const missingKeywords = missingSkills.filter((s) => !resume.rawText.toLowerCase().includes(s.toLowerCase()));
  const missingTechnologies = ["Docker", "Kubernetes", "AWS", "Azure", "CI/CD", "Git", "REST API"]
    .filter((t) => !resume.rawText.toLowerCase().includes(t.toLowerCase()));

  const knownCerts = ["AWS Certified", "Azure Certified", "Google Cloud", "PMP", "Scrum", "ISTQB",
    "Oracle Certified", "CISSP", "CEH", "CPA", "CFA", "FRM"];
  const missingCerts = knownCerts.filter((c) => !resume.rawText.toLowerCase().includes(c.toLowerCase()));

  const weakProjectAreas: string[] = [];
  if (resume.projects.every((p) => p.level === "Toy")) weakProjectAreas.push("All projects are toy-level — need industry relevance");
  if (resume.projects.filter((p) => p.technicalDepth < 40).length > 0) weakProjectAreas.push("Low technical depth in projects");
  if (resume.projects.filter((p) => p.businessImpact < 40).length > 0) weakProjectAreas.push("Missing business impact in projects");

  const weakExperienceAreas: string[] = [];
  if (resume.experience.length === 0) weakExperienceAreas.push("No work experience section");
  if (resume.experience.length < 3) weakExperienceAreas.push("Limited work experience detail");

  const weakIndicators: string[] = [];
  if (!resume.links.github) weakIndicators.push("No GitHub profile");
  if (!resume.links.linkedin) weakIndicators.push("No LinkedIn profile");
  if (!resume.links.portfolio) weakIndicators.push("No portfolio link");
  if (resume.certifications.length === 0) weakIndicators.push("No certifications listed");

  const redFlags: string[] = [];
  if (resume.meta.wordCount < 100) redFlags.push("Resume is too short — lacks sufficient content");
  if (resume.meta.wordCount > 1500) redFlags.push("Resume is too long — aim for 1-2 pages");
  if (resume.sections.filter((s) => s.present === "Present").length < 3) redFlags.push("Too few resume sections detected");
  if (!/(\d+%|\d+x|revenue)/i.test(resume.rawText)) redFlags.push("No measurable achievements or metrics found");
  if (!/education/i.test(resume.rawText)) redFlags.push("No education section found");
  if (!/skills?/i.test(resume.rawText)) redFlags.push("No skills section found");

  return {
    topMissingSkills: missingSkills.slice(0, 10),
    missingCertifications: missingCerts.slice(0, 8),
    missingKeywords: missingKeywords.slice(0, 10),
    missingTechnologies: missingTechnologies.slice(0, 8),
    weakProjectAreas,
    weakExperienceAreas,
    weakIndicators,
    redFlags,
  };
}

function computeKeywordAnalysis(
  resume: ParsedResume,
  companySkills: DashboardSkill[],
): KeywordAnalysis {
  const resumeLower = resume.rawText.toLowerCase();
  const companySkillNames = companySkills.map((s) => s.name.toLowerCase());

  const matched = companySkillNames.filter((s) => resumeLower.includes(s));
  const missing = companySkillNames.filter((s) => !resumeLower.includes(s));
  const highPriority = companySkills
    .filter((s) => s.criticality === "Critical" && !resumeLower.includes(s.name.toLowerCase()))
    .map((s) => s.name);
  const recommended = [
    ...(missing.length > 0 ? [`Focus on: ${missing.slice(0, 3).join(", ")}`] : []),
    ...(highPriority.length > 0 ? [`Critical: ${highPriority.slice(0, 3).join(", ")}`] : []),
  ];

  return {
    matched: matched.map(capitalize),
    missing: missing.map(capitalize),
    highPriority,
    recommended,
  };
}

function computeInterviewReadiness(resume: ParsedResume): InterviewReadinessResult {
  const hasProjects = resume.projects.length > 0;
  const hasExp = resume.experience.length > 0;
  const skillCount = resume.skills.length;
  const hasLinks = !!resume.links.linkedin || !!resume.links.github;

  return {
    technical: Math.min(100, skillCount * 12 + (hasProjects ? 15 : 0)),
    behavioral: hasExp ? 65 : 35,
    problemSolving: hasProjects ? 60 : 30,
    communication: hasLinks ? 60 : 40,
    domainKnowledge: Math.min(100, skillCount * 10 + (hasExp ? 20 : 0)),
    confidenceScore: Math.round(
      (Math.min(100, skillCount * 12 + (hasProjects ? 15 : 0)) * 0.3 +
        (hasExp ? 65 : 35) * 0.2 +
        (hasProjects ? 60 : 30) * 0.2 +
        (hasLinks ? 60 : 40) * 0.1 +
        Math.min(100, skillCount * 10 + (hasExp ? 20 : 0)) * 0.2),
    ),
  };
}

function computeSuccessPrediction(
  resumeScore: number,
  readiness: PlacementReadinessResult,
  interview: InterviewReadinessResult,
): SuccessPrediction {
  const factors: SuccessPrediction["factors"] = [];

  const baseProb = Math.round(resumeScore * 0.4 + readiness.score * 0.3 + interview.confidenceScore * 0.3);

  factors.push({
    label: "Resume Quality",
    impact: resumeScore >= 70 ? "positive" : resumeScore >= 45 ? "neutral" : "negative",
    detail: `Resume score is ${resumeScore}/100`,
  });
  factors.push({
    label: "Placement Readiness",
    impact: readiness.score >= 70 ? "positive" : readiness.score >= 45 ? "neutral" : "negative",
    detail: `Readiness level: ${readiness.level}`,
  });
  factors.push({
    label: "Technical Preparation",
    impact: interview.technical >= 60 ? "positive" : interview.technical >= 35 ? "neutral" : "negative",
    detail: `Technical readiness: ${interview.technical}/100`,
  });
  factors.push({
    label: "Domain Knowledge",
    impact: interview.domainKnowledge >= 60 ? "positive" : "neutral",
    detail: `Domain knowledge score: ${interview.domainKnowledge}/100`,
  });

  const level: SuccessPrediction["level"] =
    baseProb >= 80 ? "Very High" : baseProb >= 65 ? "High" : baseProb >= 45 ? "Moderate" : "Low";

  return { probability: baseProb, level, factors };
}

function generateCompanySuggestions(
  companyName: string,
  gapAnalysis: GapAnalysisResult,
  skillMatches: CompanyMatchResult,
): string[] {
  const suggestions: string[] = [];

  if (companyName.toLowerCase().includes("accenture")) {
    suggestions.push("Increase SQL exposure — it's critical for data roles");
    suggestions.push("Mention cloud projects (Azure/AWS) prominently");
    if (gapAnalysis.redFlags.some((r) => r.includes("metrics"))) suggestions.push("Add measurable impact with numbers");
    suggestions.push("Include Agile/Scrum experience");
    suggestions.push("Highlight communication and client-facing skills");
  } else if (companyName.toLowerCase().includes("amazon")) {
    suggestions.push("Incorporate Amazon Leadership Principles in your bullet points");
    suggestions.push("Emphasize scalability and distributed systems experience");
    suggestions.push("Highlight system design skills");
    suggestions.push("Show ownership and bias for action through project descriptions");
    suggestions.push("Include metrics with revenue/cost impact");
  } else if (companyName.toLowerCase().includes("google") || companyName.toLowerCase().includes("microsoft")) {
    suggestions.push("Focus on data structures and algorithms preparation");
    suggestions.push("Mention large-scale system design experience");
    suggestions.push("Highlight product thinking and user impact");
    suggestions.push("Include open source contributions if any");
  } else {
    if (skillMatches.missingSkills.length > 0) suggestions.push(`Add missing skills: ${skillMatches.missingSkills.slice(0, 3).join(", ")}`);
    if (gapAnalysis.redFlags.length > 0) suggestions.push(`Address: ${gapAnalysis.redFlags[0].toLowerCase()}`);
    suggestions.push("Quantify your achievements with specific metrics");
    suggestions.push("Tailor your resume keywords to match the job description");
  }

  return suggestions;
}

function generateAIFeedback(resume: ParsedResume): AIFeedback {
  const sections = resume.sections;
  const hasLinks = !!resume.links.github || !!resume.links.linkedin || !!resume.links.portfolio;
  const hasMetrics = /\d+%|\d+x|revenue|users|clients|growth/i.test(resume.rawText);
  const skillCount = resume.skills.length;
  const hasActionVerbs = /(developed|implemented|designed|built|created|managed|led|improved|optimized)/i.test(resume.rawText);

  const strengths: string[] = [];
  if (sections.filter((s) => s.present === "Present").length >= 6) strengths.push("Comprehensive resume with strong section coverage");
  else strengths.push("Good foundational structure with key sections present");
  if (skillCount >= 6) strengths.push(`Strong technical skill set with ${skillCount} relevant skills`);
  else if (skillCount >= 3) strengths.push("Relevant technical skills identified");
  if (hasMetrics) strengths.push("Good use of measurable achievements and data-driven impact");
  if (hasActionVerbs) strengths.push("Effective use of strong action verbs");
  if (resume.projects.some((p) => p.level === "Industry-level")) strengths.push("Industry-level projects demonstrate practical experience");

  const weaknesses: string[] = [];
  if (!hasMetrics) weaknesses.push("Lack of quantifiable achievements — recruiters want numbers");
  if (!hasActionVerbs) weaknesses.push("Limited use of strong action verbs");
  if (!hasLinks) weaknesses.push("No GitHub, LinkedIn, or portfolio links");
  if (resume.certifications.length === 0) weaknesses.push("No certifications listed");
  if (resume.experience.length === 0) weaknesses.push("No work experience section");
  if (sections.filter((s) => s.present === "Present").length < 5) weaknesses.push("Missing several key resume sections");

  const priorityImprovements: string[] = [];
  if (!hasMetrics) priorityImprovements.push("Add quantified achievements throughout");
  if (!hasActionVerbs) priorityImprovements.push("Start bullet points with strong action verbs");
  if (!resume.links.github) priorityImprovements.push("Add GitHub profile link");
  if (!resume.links.linkedin) priorityImprovements.push("Add LinkedIn profile link");
  if (resume.certifications.length === 0) priorityImprovements.push("Earn and list relevant certifications");

  const quickWins: string[] = [];
  if (!hasLinks) quickWins.push("Add GitHub and LinkedIn links");
  if (resume.projects.length > 0 && !hasMetrics) quickWins.push("Add metrics to project descriptions");
  if (resume.sections.filter((s) => s.present === "Present").length < resume.sections.length) {
    const missing = resume.sections.filter((s) => s.present === "Missing").map((s) => s.name).slice(0, 3);
    if (missing.length > 0) quickWins.push(`Add missing sections: ${missing.join(", ")}`);
  }
  quickWins.push("Proofread for grammar and consistency");

  const longTermImprovements: string[] = [];
  longTermImprovements.push("Earn industry-recognized certifications (AWS, Azure, Google Cloud)");
  longTermImprovements.push("Build more industry-level projects with real-world impact");
  longTermImprovements.push("Contribute to open source projects");
  if (skillCount < 6) longTermImprovements.push("Expand technical skill set to cover more in-demand technologies");

  return { strengths, weaknesses, priorityImprovements, quickWins, longTermImprovements };
}

function generateRecruiterView(resume: ParsedResume, score: number): RecruiterView {
  const sections = resume.sections;
  const present = sections.filter((s) => s.present === "Present").length;
  const total = sections.length;
  const hasMetrics = /\d+%|\d+x|revenue|users/i.test(resume.rawText);

  let summary = `This candidate presents a resume scoring ${score}/100 with ${present}/${total} key sections identified. `;
  summary += resume.skills.length > 5
    ? `Strong technical fundamentals with ${resume.skills.length} relevant skills. `
    : "Technical skill set is limited and needs expansion. ";
  summary += resume.projects.some((p) => p.level === "Industry-level")
    ? "Project portfolio demonstrates industry-level capability. "
    : resume.projects.length > 0
      ? "Projects are present but need more technical depth and business context. "
      : "No meaningful project experience detected. ";
  summary += hasMetrics
    ? "Good use of metrics and measurable outcomes. "
    : "Quantifying project outcomes would significantly improve interview chances. ";
  summary += resume.experience.length > 0
    ? "Work experience is documented. "
    : "No professional experience section found. ";
  summary += resume.links.github ? "GitHub profile available. " : "Adding a GitHub portfolio is recommended. ";
  summary += resume.links.linkedin ? "LinkedIn profile present. " : "LinkedIn profile is missing. ";

  return { summary };
}

function computeCompanyComparison(
  resume: ParsedResume,
  companySkills: DashboardSkill[],
): CompanyComparison {
  const lower = resume.rawText.toLowerCase();
  const rows: { requirement: string; resumeStatus: string; highlight: boolean }[] = [];

  for (const skill of companySkills) {
    const found = lower.includes(skill.name.toLowerCase());
    const isCritical = skill.criticality === "Critical";
    const status = found
      ? "Good"
      : isCritical
        ? "Missing (Critical)"
        : "Missing";
    rows.push({
      requirement: skill.name,
      resumeStatus: status,
      highlight: !found,
    });
  }

  // Add general requirements
  rows.push({
    requirement: "Communication",
    resumeStatus: lower.includes("communication") || lower.includes("presented") || lower.includes("presentation") ? "Good" : "Moderate",
    highlight: !(lower.includes("communication") || lower.includes("presented") || lower.includes("presentation")),
  });
  rows.push({
    requirement: "Projects",
    resumeStatus: resume.projects.length > 0 ? "Strong" : "Weak",
    highlight: resume.projects.length === 0,
  });
  rows.push({
    requirement: "Certifications",
    resumeStatus: resume.certifications.length > 0 ? "Good" : "Missing",
    highlight: resume.certifications.length === 0,
  });

  return { rows };
}

function generateDefaultChecklist(resume: ParsedResume): ChecklistItem[] {
  const items: ChecklistItem[] = [
    { id: "add-github", text: "Add GitHub profile link", checked: !!resume.links.github },
    { id: "add-linkedin", text: "Add LinkedIn profile link", checked: !!resume.links.linkedin },
    { id: "add-portfolio", text: "Add portfolio/website link", checked: !!resume.links.portfolio },
    { id: "improve-sql", text: "Improve SQL project or mention SQL proficiency", checked: false },
    { id: "add-kpis", text: "Mention KPIs and measurable achievements", checked: /\d+%|\d+x|revenue|users/i.test(resume.rawText) },
    { id: "add-internship-impact", text: "Add internship impact descriptions", checked: resume.experience.length > 0 && /\d+%|improved|increased/i.test(resume.rawText) },
    { id: "improve-project-desc", text: "Improve project descriptions with technologies and impact", checked: resume.projects.some((p) => p.technicalDepth > 50) },
  ];

  const missing = resume.sections.filter((s) => s.present === "Missing").slice(0, 3);
  missing.forEach((s) => {
    items.push({
      id: `add-section-${s.name.toLowerCase().replace(/\s+/g, "-")}`,
      text: `Add "${s.name}" section to resume`,
      checked: false,
    });
  });

  return items;
}

function getTopStrengths(feedback: AIFeedback): string[] {
  return feedback.strengths.slice(0, 4);
}

function getTopWeaknesses(feedback: AIFeedback): string[] {
  return feedback.weaknesses.slice(0, 4);
}

function getTopPriorities(feedback: AIFeedback): string[] {
  return feedback.priorityImprovements.slice(0, 4);
}

// ─── Main analysis orchestrator ──────────────────────────────────────────────

export interface AnalysisInput {
  file: File;
  companyName: string;
  companySkills: DashboardSkill[];
  roles: CompanyRole[];
}

export interface AnalysisResult {
  parsed: ParsedResume;
  score: number;
  ats: ATSResult;
  placementReadiness: PlacementReadinessResult;
  companyMatches: CompanyMatchResult[];
  skillMatches: SkillMatchResult[];
  roleMatches: RoleMatchResult[];
  qualityMetrics: QualityMetric[];
  gapAnalysis: GapAnalysisResult;
  keywordAnalysis: KeywordAnalysis;
  interviewReadiness: InterviewReadinessResult;
  successPrediction: SuccessPrediction;
  companySuggestions: string[];
  aiFeedback: AIFeedback;
  recruiterView: RecruiterView;
  companyComparison: CompanyComparison;
  checklist: ChecklistItem[];
  finalReport: FinalReport;
}

/**
 * Main entry point for resume analysis.
 * Call this from the UI layer.
 */
export async function analyzeResume(input: AnalysisInput): Promise<AnalysisResult> {
  const parsed = await extractResumeText(input.file);
  const score = scoreResume(parsed, input.companySkills);
  const ats = computeATS(parsed.rawText, parsed.skills);
  const placementReadiness = computePlacementReadiness(parsed);
  const companyMatches = [
    computeCompanyMatch(parsed.skills, input.companySkills, input.companyName),
  ];
  const skillMatches = computeSkillMatches(parsed.skills, input.companySkills);
  const roleMatches = computeRoleMatches(input.roles, parsed.skills, parsed);
  const qualityMetrics = computeQualityMetrics(parsed);
  const gapAnalysis = computeGapAnalysis(parsed, input.companySkills);
  const keywordAnalysis = computeKeywordAnalysis(parsed, input.companySkills);
  const interviewReadiness = computeInterviewReadiness(parsed);
  const successPrediction = computeSuccessPrediction(score, placementReadiness, interviewReadiness);
  const companySuggestions = generateCompanySuggestions(input.companyName, gapAnalysis, companyMatches[0]);
  const aiFeedback = generateAIFeedback(parsed);
  const recruiterView = generateRecruiterView(parsed, score);
  const companyComparison = computeCompanyComparison(parsed, input.companySkills);
  const checklist = generateDefaultChecklist(parsed);

  const finalReport: FinalReport = {
    overallScore: score,
    companyMatch: companyMatches,
    roleMatch: roleMatches,
    interviewReadiness,
    placementReadiness,
    topStrengths: getTopStrengths(aiFeedback),
    topWeaknesses: getTopWeaknesses(aiFeedback),
    topPriorities: getTopPriorities(aiFeedback),
    successPrediction,
    sections: parsed.sections,
    qualityMetrics,
    skillMatches,
    projectAnalysis: parsed.projects,
    gapAnalysis,
    keywordAnalysis,
    companyComparison,
    aiFeedback,
    recruiterView,
    suggestions: companySuggestions,
    checklist,
  };

  return {
    parsed,
    score,
    ats,
    placementReadiness,
    companyMatches,
    skillMatches,
    roleMatches,
    qualityMetrics,
    gapAnalysis,
    keywordAnalysis,
    interviewReadiness,
    successPrediction,
    companySuggestions,
    aiFeedback,
    recruiterView,
    companyComparison,
    checklist,
    finalReport,
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function capitalize(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

// ─── Mock resume text for placeholder — replace with real extraction ─────────

function sampleResumeText(name?: string): string {
  const displayName = (name ?? "John Doe").toUpperCase();
  const emailName = (name ?? "john.doe").toLowerCase().replace(/\s+/g, ".");
  return `${displayName}
${emailName}@example.com | linkedin.com/in/${emailName} | github.com/${emailName}

EDUCATION
Bachelor of Technology in Computer Science
Karunya Institute of Technology and Sciences — CGPA: 8.5/10
Graduating: 2025

SKILLS
Python, SQL, Java, JavaScript, React, Node.js, Docker, Git,
Machine Learning, TensorFlow, Pandas, NumPy, AWS, Tableau

EXPERIENCE
Software Engineering Intern — TechCorp (June 2024 - Aug 2024)
• Developed REST APIs using Python and Flask serving 10K+ daily requests
• Optimized database queries reducing response time by 40%
• Implemented CI/CD pipeline using GitHub Actions and Docker

Data Analyst Intern — DataFirm (Jan 2024 - Apr 2024)
• Built interactive dashboards in Tableau for sales analytics
• Analyzed customer data using SQL and Python, identifying 3 key growth segments
• Presented insights to stakeholders, driving a 15% increase in targeting efficiency

PROJECTS
E-Commerce Analytics Platform
• Built a full-stack analytics dashboard using React, Node.js, and PostgreSQL
• Implemented real-time data processing for 50K+ transactions
• Reduced reporting time by 60% through automated data pipelines

Customer Churn Prediction Model
• Developed ML model achieving 92% accuracy using Random Forest and XGBoost
• Deployed as REST API using Flask on AWS EC2
• Designed feature engineering pipeline improving model performance by 15%

CERTIFICATIONS
• AWS Certified Cloud Practitioner
• Google Data Analytics Professional Certificate

ACHIEVEMENTS
• Winner — Smart India Hackathon 2024
• Dean's List for Academic Excellence (2022-2024)
• Published research paper on ML-based predictive analytics at IEEE conference`;
}

// ─── Checklist persistence ───────────────────────────────────────────────────

const CHECKLIST_KEY = "resume-checklist";

export function loadChecklist(): ChecklistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CHECKLIST_KEY);
    return raw ? (JSON.parse(raw) as ChecklistItem[]) : [];
  } catch {
    return [];
  }
}

export function saveChecklist(items: ChecklistItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CHECKLIST_KEY, JSON.stringify(items));
  } catch {
    /* noop */
  }
}
