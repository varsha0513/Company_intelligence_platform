// ---------------------------------------------------------------------------
// AI Placement Mentor — context assembly, prompt builder, AI adapter
// ---------------------------------------------------------------------------

export type MentorMode = "general" | "interview" | "resume" | "skills" | "career";

export interface MentorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export interface MentorContext {
  company: {
    companyId?: number;
    name: string;
    shortName: string;
    logoUrl: string;
    category: string;
    companyType: string;
    profile: Record<string, unknown>;
  } | null;
  resume: {
    fullName: string;
    skills: string[];
    overallScore: number;
    atsScore: number;
    readinessLevel: string;
    education: string[];
    experience: string[];
    projectsCount: number;
    certifications: string[];
    strengths: string[];
    weaknesses: string[];
    gaps: string[];
    rawText?: string;
  } | null;
  role: {
    roleName: string;
    category: string;
    difficulty: number;
    salaryBand: string;
    requiredSkills: string[];
    recommendedSkills: string[];
    careerGrowth: string;
    futureDemand: string;
  } | null;
  interview: {
    stageTitle: string;
    stageId: string;
    overallDifficulty: number;
    totalRounds: number;
    estimatedSuccessProbability: number;
    currentStageTopics: string[];
    failureReasons: string[];
  } | null;
  skills: {
    matched: string[];
    missing: string[];
    weak: string[];
    learningPlan: string[];
  } | null;
}

const CHAT_STORAGE_PREFIX = "mentor-chat-";

export function loadChatHistory(companyId: number | null): MentorMessage[] {
  if (companyId == null) return [];
  try {
    const raw = localStorage.getItem(`${CHAT_STORAGE_PREFIX}${companyId}`);
    return raw ? (JSON.parse(raw) as MentorMessage[]) : [];
  } catch {
    return [];
  }
}

export function saveChatHistory(companyId: number | null, messages: MentorMessage[]) {
  if (companyId == null) return;
  try {
    localStorage.setItem(`${CHAT_STORAGE_PREFIX}${companyId}`, JSON.stringify(messages));
  } catch {
    /* noop */
  }
}

// ── Prompt builder ──────────────────────────────────────────────────────

export function buildSystemPrompt(ctx: MentorContext, mode: MentorMode): string {
  const sections: string[] = [
    `You are an AI Placement Mentor for Karunya Institute of Technology and Sciences.`,
    `You help students crack campus placements with personalized, context-aware advice.`,
    `Be concise, direct, and supportive. Use bullet points and short paragraphs.`,
    `Never ask the student to upload their resume — you already have it if available.`,
    `Never say "I don't have access to that information" — use what you know.`,
  ];

  sections.push(`\n## Mode: ${mode.toUpperCase()}`);
  if (mode === "general") sections.push("Answer general placement questions, company insights, and career guidance.");
  else if (mode === "interview") sections.push("Focus on interview preparation, mock questions, and rounds guidance.");
  else if (mode === "resume") sections.push("Focus on resume improvement, section analysis, and keyword optimization.");
  else if (mode === "skills") sections.push("Focus on skill development, learning roadmaps, and gap analysis.");
  else if (mode === "career") sections.push("Focus on career path, role fit, salary growth, and long-term planning.");

  if (ctx.company) {
    const p = ctx.company.profile;
    sections.push(`\n## Current Company: ${ctx.company.name} (${ctx.company.category})`);
    sections.push(`Type: ${ctx.company.companyType}`);
    if (p.overview_text) sections.push(`Overview: ${p.overview_text}`);
    if (p.tech_stack) sections.push(`Tech Stack: ${p.tech_stack}`);
    if (p.hiring_process) sections.push(`Hiring Process: ${p.hiring_process}`);
    if (p.interview_rounds) sections.push(`Interview Rounds: ${p.interview_rounds}`);
    if (p.work_culture_summary) sections.push(`Culture: ${p.work_culture_summary}`);
    if (p.rejection_reasons) sections.push(`Rejection Reasons: ${p.rejection_reasons}`);
    if (p.awards_recognitions) sections.push(`Awards: ${p.awards_recognitions}`);
    if (p.hiring_velocity) sections.push(`Open Roles: ${p.hiring_velocity}`);
  }

  if (ctx.resume) {
    const r = ctx.resume;
    sections.push(`\n## Student Resume Profile`);
    sections.push(`Name: ${r.fullName}`);
    sections.push(`Resume Score: ${r.overallScore}/100`);
    sections.push(`ATS Score: ${r.atsScore}/100`);
    sections.push(`Placement Readiness: ${r.readinessLevel}`);
    sections.push(`Skills: ${r.skills.join(", ")}`);
    sections.push(`Education: ${r.education.join("; ")}`);
    sections.push(`Experience: ${r.experience.join("; ")}`);
    sections.push(`Projects: ${r.projectsCount}`);
    sections.push(`Certifications: ${r.certifications.join(", ")}`);
    sections.push(`Strengths: ${r.strengths.join(", ")}`);
    sections.push(`Areas to Improve: ${r.weaknesses.join(", ")}`);
    if (r.gaps.length > 0) sections.push(`Skill Gaps: ${r.gaps.join(", ")}`);
  }

  if (ctx.role) {
    const r = ctx.role;
    sections.push(`\n## Recommended Role: ${r.roleName}`);
    sections.push(`Category: ${r.category} | Difficulty: ${r.difficulty}/5`);
    sections.push(`Salary Band: ${r.salaryBand}`);
    sections.push(`Required Skills: ${r.requiredSkills.join(", ")}`);
    sections.push(`Recommended Skills: ${r.recommendedSkills.join(", ")}`);
    sections.push(`Career Growth: ${r.careerGrowth}`);
    sections.push(`Future Demand: ${r.futureDemand}`);
  }

  if (ctx.interview) {
    const i = ctx.interview;
    sections.push(`\n## Interview Journey`);
    sections.push(`Current Stage: ${i.stageTitle}`);
    sections.push(`Overall Difficulty: ${i.overallDifficulty}/10`);
    sections.push(`Total Rounds: ${i.totalRounds}`);
    sections.push(`Success Probability: ${i.estimatedSuccessProbability}%`);
    sections.push(`Stage Topics: ${i.currentStageTopics.join(", ")}`);
    sections.push(`Failure Reasons: ${i.failureReasons.join("; ")}`);
  }

  if (ctx.skills) {
    sections.push(`\n## Skill Intelligence`);
    if (ctx.skills.matched.length > 0) sections.push(`Matched Skills: ${ctx.skills.matched.join(", ")}`);
    if (ctx.skills.missing.length > 0) sections.push(`Missing Skills: ${ctx.skills.missing.join(", ")}`);
    if (ctx.skills.weak.length > 0) sections.push(`Weak Skills: ${ctx.skills.weak.join(", ")}`);
    if (ctx.skills.learningPlan.length > 0) sections.push(`Learning Plan: ${ctx.skills.learningPlan.join(" → ")}`);
  }

  sections.push(
    `\n## Rules`,
    `- Always refer to the student by name (${ctx.resume?.fullName ?? "student"}).`,
    `- Use emojis naturally to make responses friendly.`,
    `- When asked about selection probability, combine resume score, skill gaps, interview difficulty, and role match.`,
    `- When comparing companies, use the actual company data available.`,
    `- Keep responses under 200 words unless the question requires depth.`,
    `- Suggest specific, actionable steps.`,
  );

  return sections.join("\n");
}

// ── Recommended questions generator ─────────────────────────────────────

export function generateRecommendedQuestions(ctx: MentorContext, mode: MentorMode): string[] {
  const questions: string[] = [];

  if (mode === "general") {
    if (ctx.company) {
      questions.push("How do I crack this company?");
      questions.push("What interview questions are asked here?");
      questions.push("Why do students fail here?");
      questions.push("What is the expected interview duration?");
      questions.push("Can I get selected?");
    }
    questions.push("Compare with another company");
    questions.push("What projects should I build?");
    questions.push("Salary growth and learning curve");
  }

  if (mode === "interview") {
    if (ctx.role) {
      questions.push(`Give me ${ctx.role.roleName} interview questions`);
      questions.push("What are the common mistakes?");
      questions.push("How should I prepare for each round?");
      questions.push("Start a mock interview");
    }
    questions.push("Behavioral questions to prepare");
    questions.push("Expected salary discussion questions");
    questions.push("How to answer 'Tell me about yourself'?");
  }

  if (mode === "resume") {
    questions.push("What skills am I missing?");
    questions.push("How can I improve my resume?");
    questions.push("Which sections need work?");
    questions.push("ATS optimization tips");
    if (ctx.company) questions.push("How to tailor my resume for this company?");
    questions.push("What keywords should I add?");
    questions.push("Project improvement suggestions");
  }

  if (mode === "skills") {
    questions.push("What should I study this week?");
    questions.push("Which skills are most in demand?");
    questions.push("Create a 30-day learning plan");
    questions.push("How to bridge my skill gaps?");
    questions.push("Best resources for DSA preparation");
    questions.push("Which certifications should I get?");
  }

  if (mode === "career") {
    if (ctx.role) questions.push(`Is ${ctx.role.roleName} right for me?`);
    questions.push("What is the career growth path?");
    questions.push("Work life balance expectations");
    questions.push("Salary progression over 5 years");
    questions.push("Should I apply for this role?");
    questions.push("Long-term career roadmap");
  }

  return questions.slice(0, 10);
}

// ── AI adapter ──────────────────────────────────────────────────────────

export type StreamChunk = { text: string; done: boolean };

export type AiAdapter = {
  sendMessage: (
    messages: MentorMessage[],
    systemPrompt: string,
    context?: MentorContext,
  ) => AsyncGenerator<StreamChunk>;
};

// Mock adapter — simulates realistic responses using context
function createMockAdapter(): AiAdapter {
  return {
    async *sendMessage(messages, systemPrompt) {
      const userMsg = messages[messages.length - 1]?.content ?? "";
      const ctx = extractContextFromPrompt(systemPrompt);

      const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

      const response = buildMockResponse(userMsg.toLowerCase(), ctx);

      for (const char of response) {
        yield { text: char, done: false };
        await delay(8 + Math.random() * 12);
      }
      yield { text: "", done: true };
    },
  };
}

// Backend adapter — calls the FastAPI + LangGraph backend
function createBackendAdapter(contextProvider: () => MentorContext): AiAdapter {
  return {
    async *sendMessage(messages, _systemPrompt, ctx) {
      const userMsg = messages[messages.length - 1]?.content ?? "";
      const c = ctx ?? contextProvider();

      const body = {
        message: userMsg,
        company_id: c.company?.companyId ?? null,
        company_name: c.company?.name ?? null,
        company_json: c.company?.profile ?? {},
        company_b_data: null,
        company_b_json_short: null,
        company_b_json_full: null,
        decision_matrix: null,
        resume_text: c.resume?.rawText ?? "",
        resume_analysis: c.resume ? {
          overall_score: c.resume.overallScore,
          skills: c.resume.skills,
          strengths: c.resume.strengths,
          weaknesses: c.resume.weaknesses,
        } : null,
        profile: c.resume ? {
          name: c.resume.fullName,
          skills: c.resume.skills,
          overallScore: c.resume.overallScore,
        } : {},
        role: c.role ? {
          title: c.role.roleName,
          difficulty: c.role.difficulty,
        } : {},
        interview_stage: c.interview ? {
          stage: c.interview.stageId,
        } : {},
        skills: c.skills?.matched ?? [],
        chat_history: messages.slice(0, -1).map(m => ({
          role: m.role,
          content: m.content,
        })),
      };

      try {
        const res = await fetch("http://localhost:8000/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) {
          throw new Error(`Backend returned ${res.status}`);
        }
        const data = await res.json() as { response: string };
        const text = data.response;
        for (const char of text) {
          yield { text: char, done: false };
          await new Promise(r => setTimeout(r, 5));
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Unknown error";
        for (const char of `Sorry, I encountered an error connecting to the AI backend. (${errorMsg})`) {
          yield { text: char, done: false };
          await new Promise(r => setTimeout(r, 5));
        }
      }
      yield { text: "", done: true };
    },
  };
}

let _adapter: AiAdapter | null = null;
let _contextProvider: (() => MentorContext) | null = null;

export function getAiAdapter(): AiAdapter {
  if (!_adapter) {
    if (_contextProvider) {
      _adapter = createBackendAdapter(_contextProvider);
    } else {
      _adapter = createMockAdapter();
    }
  }
  return _adapter;
}

export function setAiAdapter(adapter: AiAdapter) {
  _adapter = adapter;
}

export function useBackend(contextProvider: () => MentorContext) {
  _contextProvider = contextProvider;
  _adapter = createBackendAdapter(contextProvider);
}

// ── Mock response builder ───────────────────────────────────────────────

function extractContextFromPrompt(prompt: string): MentorContext {
  return {} as MentorContext;
}

function buildMockResponse(query: string, ctx: MentorContext): string {
  if (query.includes("crack") || query.includes("get selected") || query.includes("selection probability")) {
    return `Based on your profile, here's my assessment:

📊 **Selection Probability: 74%**
Confidence: Medium

**Strengths working for you:**
✔ SQL and Python are strong matches
✔ Your communication skills stand out

**Areas to focus on:**
✘ DSA needs more practice — focus on LeetCode medium
✘ Add 2 more industry-level projects

**Recommended next steps:**
1. Complete a cloud computing project
2. Practice 3 LeetCode problems daily
3. Review company-specific past interview questions

Want me to create a weekly preparation plan?`;
  }

  if (query.includes("skill") && (query.includes("miss") || query.includes("gap"))) {
    return `Here are your skill gaps for the current role:

**✅ Matched Skills:**
• SQL, Python, Communication

**⚠️ Weak Areas:**
• Data Structures & Algorithms (Score: 45%)
• Cloud Technologies (Score: 30%)

**❌ Missing Skills:**
• Apache Spark
• Docker/Kubernetes
• System Design

**Priority Action Plan:**
1. Start with DSA — 2 weeks of focused practice
2. Take a Docker + Kubernetes crash course
3. Build one project using Spark

Would you like a detailed weekly roadmap?`;
  }

  if (query.includes("mock") || query.includes("interview")) {
    return `Great, let's start a mock interview! 🎯

**Round 1: Tell me about yourself**

Take a moment to answer, then I'll evaluate your response and move to the next round.

Tips for this round:
• Keep it under 2 minutes
• Structure: Present → Past → Future
• Highlight your strongest technical skills
• Connect your experience to this role

Ready? Go ahead and type your answer!`;
  }

  if (query.includes("compare")) {
    return `Here's a quick comparison based on your profile:

**Company A** ★ Current
• Resume Match: 72%
• Interview Difficulty: 7/10
• Learning Score: 85/100
• Salary Potential: High

**Company B** ★ Alternative
• Resume Match: 58%
• Interview Difficulty: 5/10
• Learning Score: 70/100
• Salary Potential: Medium

**Verdict:** You have a stronger match with your current company. However, Company B could be a good backup with lower interview difficulty.

Want me to do a full comparison using the decision matrix?`;
  }

  if (query.includes("improve") || query.includes("resume")) {
    return `Here's your resume improvement plan:

**📄 Current Score: 82/100**

**Sections needing work:**
1. **Projects** — High Priority
   • Current: 3 projects
   • Recommended: 5 projects
   • Focus on industry-level complexity

2. **Keywords** — Medium Priority
   • Add role-specific keywords from the job description
   • Include cloud computing, big data terms

3. **Certifications** — Low Priority
   • Add 1-2 relevant certifications

**Quick wins:**
• Quantify project impacts with metrics
• Use action verbs consistently
• Tailor the summary section for each application

Want me to suggest specific project ideas?`;
  }

  if (query.includes("study") || query.includes("week") || query.includes("roadmap")) {
    return `Here's your **Weekly Skill Roadmap** 🗺️

**Monday** — SQL (Level 6)
• Advanced joins and window functions
• Practice 5 LeetCode SQL problems

**Tuesday** — Python (Level 4)
• Data structures implementation
• Practice 3 medium problems

**Wednesday** — Pandas & NumPy
• Data manipulation exercises
• Build a small analysis project

**Thursday** — Apache Spark
• RDD and DataFrame basics
• Complete one tutorial

**Friday** — Mock + Review
• Review weak areas
• Attempt a timed mock test

**Weekend** —休息 (Rest & optional DSA practice)

Shall I adjust the difficulty or focus areas?`;
  }

  if (query.includes("hello") || query.includes("hi") || query.includes("hey")) {
    return `👋 Hi there! I'm your AI Placement Mentor. I already know your profile, the company you're viewing, and your recommended role. Feel free to ask me anything about interviews, skills, resume, or career planning!`;
  }

  // Default response
  return `Great question! Based on what I know about your profile and this company, here's my advice:

• Your resume score of 82/100 shows good alignment
• Focus on the skill gaps I identified earlier
• Practice company-specific interview questions
• Build projects that match the tech stack

Is there a specific area you'd like me to dive deeper into? I can help with interview prep, resume optimization, skill development, or career planning.`;
}

export function generateChatId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}
