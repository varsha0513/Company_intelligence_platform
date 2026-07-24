import { isNullish } from "./companyData";

export interface FailureCategory {
  id: string;
  title: string;
  icon: string;
  score: number;
  severity: "Critical" | "High" | "Medium" | "Low";
  confidence: number;
  color: string;
  description: string;
  preparationAdvice: string;
  estimatedImpact: string;
}

export interface WeekPlan {
  week: number;
  title: string;
  items: string[];
}

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface CommonMistake {
  id: string;
  text: string;
  detail: string;
}

export interface ImprovementTip {
  id: string;
  text: string;
  category: string;
}

export function parseGrade(value: unknown): number | null {
  if (isNullish(value)) return null;
  const s = String(value).trim().toLowerCase();
  const map: Record<string, number> = {
    excellent: 92, outstanding: 95, "very high": 85, high: 78,
    "above average": 70, good: 65, average: 50, moderate: 50,
    "below average": 35, low: 25, "very low": 15, poor: 20, minimal: 10,
  };
  for (const [k, v] of Object.entries(map)) {
    if (s.includes(k)) return v;
  }
  const num = parseFloat(s.replace(/[^0-9.]/g, ""));
  if (!isNaN(num)) {
    if (num >= 90) return 92;
    if (num >= 75) return 78;
    if (num >= 60) return 65;
    if (num >= 40) return 50;
    if (num >= 20) return 25;
    return 10;
  }
  return null;
}

export function countYes(...vals: (string | undefined | null)[]): number {
  return vals.filter((v) => {
    if (isNullish(v)) return false;
    const s = String(v).toLowerCase();
    return s.includes("yes") || s.includes("true") || s.includes("available") ||
           s.includes("strong") || s.includes("high") || s.includes("good") ||
           s.includes("excellent");
  }).length;
}

export function countListItems(key: string, profile: Record<string, unknown>): number {
  const v = profile[key];
  if (isNullish(v)) return 0;
  return String(v).split(/[\n;•]/).filter(Boolean).length;
}

export function techStackKeywords(profile: Record<string, unknown>): string[] {
  const v = profile.tech_stack;
  if (isNullish(v)) return [];
  return String(v).split(/[\n;•,]/).map((s) => s.trim().toLowerCase()).filter(Boolean);
}

export function inferFailureCategories(profile: Record<string, unknown>): FailureCategory[] {
  const hasDSA = (): boolean => {
    const stack = techStackKeywords(profile);
    const dsaKeywords = ["dsa", "algorithm", "data structure", "leetcode", "competitive"];
    return stack.some((t) => dsaKeywords.some((k) => t.includes(k)));
  };

  const hasCloud = (): boolean => {
    const stack = techStackKeywords(profile);
    return stack.some((t) => ["aws", "gcp", "azure", "cloud", "docker", "k8s", "kubernetes"].some((k) => t.includes(k)));
  };

  const hasAI = (): boolean => {
    const stack = techStackKeywords(profile);
    return stack.some((t) => ["ai", "ml", "machine learning", "deep learning", "nlp", "tensorflow", "pytorch"].some((k) => t.includes(k)));
  };

  const hasDb = (): boolean => {
    const stack = techStackKeywords(profile);
    return stack.some((t) => ["sql", "mysql", "postgresql", "mongodb", "database", "dbms"].some((k) => t.includes(k)));
  };

  const hasOs = (): boolean => profile.os_knowledge != null && !isNullish(profile.os_knowledge);
  const hasNetworks = (): boolean => profile.computer_networks != null && !isNullish(profile.computer_networks);

  const techCount = countListItems("tech_stack", profile);
  const cultureGrade = parseGrade(profile.work_culture_summary);
  const brandGrade = parseGrade(profile.brand_value);
  const innovationGrade = parseGrade(profile.innovation_roadmap);
  const learningGrade = parseGrade(profile.learning_culture);
  const growthGrade = parseGrade(profile.internal_mobility);
  const commGrade = parseGrade(profile.communication_expected);
  const teamSize = countListItems("key_leaders", profile);
  const productsCount = countListItems("offerings_description", profile);
  const companyType = String(profile.company_type ?? "").toLowerCase();
  const isProduct = companyType.includes("product") || companyType.includes("dream") || companyType.includes("super");
  const interviewDifficulty = parseGrade(profile.interview_difficulty);
  const glassdoor = parseGrade(profile.glassdoor_rating);

  const baseScore = (companyName: string) => {
    const keywords = companyName.toLowerCase();
    const prestigeBonuses: string[] = ["google", "microsoft", "amazon", "meta", "apple", "netflix", "uber", "stripe", "twitter", "linkedin", "salesforce", "adobe", "intuit", "oracle", "cisco", "vmware", "splunk", "datadog", "mongodb", "cloudflare", "atlassian", "servicenow", "workday", "palantir", "snowflake", "databricks"];
    return prestigeBonuses.some((p) => keywords.includes(p)) ? 15 : 0;
  };

  const name = String(profile.name ?? "");

  const categories: FailureCategory[] = [
    {
      id: "communication",
      title: "Poor Communication",
      icon: "MessageSquare",
      score: Math.min(95, 45 + (commGrade ?? 50) * 0.4 + (isProduct ? 10 : 0) + baseScore(name) * 0.3),
      severity: "High",
      confidence: 78 + Math.min(15, Math.round(techCount * 2)),
      color: "#F59E0B",
      description: "Most interview rounds assess communication through project explanations, design discussions, and behavioral questions.",
      preparationAdvice: "Practice speaking about your projects daily. Record yourself. Use the STAR method for behavioral answers.",
      estimatedImpact: "Affects every interview round — both technical and HR.",
    },
    {
      id: "problemSolving",
      title: "Weak Problem Solving",
      icon: "BrainCircuit",
      score: Math.min(92, 40 + (innovationGrade ?? 50) * 0.35 + (techCount > 5 ? 15 : 0) + (isProduct ? 12 : 0) + baseScore(name) * 0.2),
      severity: "Critical",
      confidence: 82 + Math.min(12, Math.round((glassdoor ?? 50) * 0.15)),
      color: "#EF4444",
      description: "Companies expect structured problem-solving — break down problems, propose solutions, analyze trade-offs.",
      preparationAdvice: "Solve diverse problems daily. Focus on understanding patterns, not memorizing solutions.",
      estimatedImpact: "Critical for technical rounds. Weakness here almost always leads to rejection.",
    },
    {
      id: "programming",
      title: "Weak Programming Fundamentals",
      icon: "Code",
      score: Math.min(90, 35 + (techCount > 3 ? 20 : 5) + (hasDSA() ? 15 : 0) + baseScore(name) * 0.3),
      severity: "Critical",
      confidence: 85 + Math.min(10, Math.round(techCount * 1.5)),
      color: "#EF4444",
      description: "OOPS, data structures, time complexity, and language-specific fundamentals are tested in most coding rounds.",
      preparationAdvice: "Revise OOPS concepts, practice writing clean code, and understand time/space complexity analysis.",
      estimatedImpact: "Foundational — weak fundamentals lead to failure in coding interviews.",
    },
    {
      id: "dsa",
      title: "Weak DSA",
      icon: "GitBranch",
      score: Math.min(95, 30 + (hasDSA() ? 25 : 0) + (techCount > 5 ? 10 : 0) + (isProduct ? 20 : 5) + baseScore(name) * 0.3),
      severity: "Critical",
      confidence: 80 + Math.min(15, Math.round(techCount * 2)),
      color: "#EF4444",
      description: "Arrays, strings, trees, graphs, DP — DSA rounds are the primary filter in most top company interviews.",
      preparationAdvice: "Solve 150+ problems covering arrays, strings, trees, graphs, and dynamic programming. Use LeetCode.",
      estimatedImpact: "The #1 rejection reason for top tech companies.",
    },
    {
      id: "sql",
      title: "Weak SQL",
      icon: "Database",
      score: Math.min(88, 35 + (hasDb() ? 20 : 0) + (techCount > 4 ? 10 : 0) + (isProduct ? 8 : 15)),
      severity: "High",
      confidence: 75 + Math.min(15, Math.round(techCount * 1.5)),
      color: "#F59E0B",
      description: "JOINs, aggregations, subqueries, window functions — SQL is tested even in non-data roles.",
      preparationAdvice: "Practice complex SQL queries — JOINS, GROUP BY, window functions, and query optimization.",
      estimatedImpact: "Medium-High. Even product companies expect basic SQL proficiency.",
    },
    {
      id: "dbms",
      title: "Weak DBMS",
      icon: "Server",
      score: Math.min(82, 30 + (hasDb() ? 18 : 0) + (techCount > 4 ? 10 : 0)),
      severity: "Medium",
      confidence: 70 + Math.min(12, Math.round(techCount)),
      color: "#3B82F6",
      description: "Normalization, indexing, transactions, ACID properties, and database design concepts.",
      preparationAdvice: "Study normalization forms, indexing strategies, transaction isolation levels, and CAP theorem.",
      estimatedImpact: "Medium. Relevant for backend and full-stack roles.",
    },
    {
      id: "os",
      title: "Weak Operating Systems",
      icon: "Monitor",
      score: Math.min(80, 25 + (hasOs() ? 20 : 0) + (techCount > 3 ? 12 : 5) + (isProduct ? 10 : 0)),
      severity: "Medium",
      confidence: 68 + Math.min(12, Math.round(techCount)),
      color: "#3B82F6",
      description: "Processes, threads, memory management, synchronization, and deadlocks are commonly asked.",
      preparationAdvice: "Cover processes, threads, concurrency, memory management, and file systems. Practice with simple OS problems.",
      estimatedImpact: "Medium. Asked in backend and systems interviews.",
    },
    {
      id: "networks",
      title: "Weak Computer Networks",
      icon: "Wifi",
      score: Math.min(78, 25 + (hasNetworks() ? 22 : 0) + (techCount > 3 ? 10 : 5)),
      severity: "Medium",
      confidence: 65 + Math.min(12, Math.round(techCount)),
      color: "#3B82F6",
      description: "TCP/IP, HTTP/HTTPS, DNS, load balancing, and network architecture questions.",
      preparationAdvice: "Understand OSI model, TCP/IP stack, HTTP protocols, DNS resolution, and basic network troubleshooting.",
      estimatedImpact: "Medium. Important for infrastructure and full-stack roles.",
    },
    {
      id: "aptitude",
      title: "Poor Aptitude",
      icon: "Calculator",
      score: Math.min(85, 30 + (glassdoor ?? 50) * 0.3 + (isProduct ? 15 : 5) + baseScore(name) * 0.2),
      severity: "High",
      confidence: 72 + Math.min(10, Math.round((glassdoor ?? 50) * 0.12)),
      color: "#F59E0B",
      description: "Quantitative, logical reasoning, and verbal ability tests are common in initial screening rounds.",
      preparationAdvice: "Practice quantitative aptitude, logical reasoning, and verbal ability daily for 30 minutes.",
      estimatedImpact: "High for initial screening. Weak aptitude eliminates candidates before technical rounds.",
    },
    {
      id: "resume",
      title: "Weak Resume",
      icon: "FileText",
      score: Math.min(90, 40 + (productsCount > 0 ? 15 : 5) + (techCount > 2 ? 10 : 0) + baseScore(name) * 0.25),
      severity: "High",
      confidence: 80 + Math.min(10, Math.round(techCount)),
      color: "#F59E0B",
      description: "Resumes without quantified impact, weak formatting, or missing keywords get filtered out quickly.",
      preparationAdvice: "Quantify achievements, use action verbs, tailor resume for each company, and include relevant projects.",
      estimatedImpact: "High. Your resume is the first filter — weak resumes never reach interviews.",
    },
    {
      id: "projects",
      title: "No Real Projects",
      icon: "FolderGit2",
      score: Math.min(95, 35 + (productsCount > 2 ? 15 : 5) + (techCount > 4 ? 12 : 0) + (learningGrade ?? 50) * 0.2 + baseScore(name) * 0.2),
      severity: "Critical",
      confidence: 85 + Math.min(10, Math.round(techCount)),
      color: "#EF4444",
      description: "Companies expect real-world projects demonstrating full-stack development, problem-solving, and technical depth.",
      preparationAdvice: "Build 2-3 end-to-end projects. Deploy them. Write clean code and add them to GitHub with proper READMEs.",
      estimatedImpact: "Critical. No real projects = no interview call at most companies.",
    },
    {
      id: "internship",
      title: "No Internship Experience",
      icon: "Briefcase",
      score: Math.min(88, 30 + (productsCount > 1 ? 12 : 5) + (techCount > 3 ? 10 : 0) + (growthGrade ?? 50) * 0.2),
      severity: "High",
      confidence: 75 + Math.min(10, Math.round(techCount)),
      color: "#F59E0B",
      description: "Internship experience demonstrates real-world exposure and is heavily weighted in shortlisting.",
      preparationAdvice: "Apply to 50+ internships. Work on open-source. Build a portfolio. Network on LinkedIn.",
      estimatedImpact: "High. Candidates with internships have 60% higher shortlisting rates.",
    },
    {
      id: "behavioral",
      title: "Poor Behavioral Interview",
      icon: "Users",
      score: Math.min(85, 35 + (cultureGrade ?? 50) * 0.35 + (commGrade ?? 50) * 0.2 + (teamSize > 3 ? 10 : 0)),
      severity: "High",
      confidence: 75 + Math.min(10, Math.round((cultureGrade ?? 50) * 0.12)),
      color: "#F59E0B",
      description: "Behavioral rounds assess cultural fit, leadership potential, conflict resolution, and teamwork.",
      preparationAdvice: "Prepare 8-10 STAR stories covering leadership, failure, conflict, teamwork, and achievement scenarios.",
      estimatedImpact: "High. Even technically strong candidates fail behavioral rounds.",
    },
    {
      id: "teamwork",
      title: "Poor Teamwork",
      icon: "Handshake",
      score: Math.min(78, 30 + (cultureGrade ?? 50) * 0.3 + (teamSize > 2 ? 12 : 5) + (commGrade ?? 50) * 0.15),
      severity: "Medium",
      confidence: 68 + Math.min(10, Math.round((cultureGrade ?? 50) * 0.1)),
      color: "#3B82F6",
      description: "Collaboration, conflict resolution, and cross-functional work are assessed throughout interviews.",
      preparationAdvice: "Practice explaining how you handled disagreements, mentored peers, and contributed to team goals.",
      estimatedImpact: "Medium. Teamwork gaps can fail the cultural fit assessment.",
    },
    {
      id: "systemDesign",
      title: "Weak System Design",
      icon: "Layers",
      score: Math.min(92, 20 + (techCount > 5 ? 25 : 5) + (isProduct ? 20 : 5) + (innovationGrade ?? 50) * 0.25 + baseScore(name) * 0.3),
      severity: "Critical",
      confidence: 78 + Math.min(15, Math.round(techCount * 2)),
      color: "#EF4444",
      description: "System design rounds evaluate architecture skills, scalability thinking, and technical breadth.",
      preparationAdvice: "Study system design fundamentals — scalability, caching, databases, microservices, and trade-off analysis.",
      estimatedImpact: "Critical for mid-senior roles and top tech companies.",
    },
    {
      id: "cloud",
      title: "Weak Cloud Knowledge",
      icon: "Cloud",
      score: Math.min(85, 15 + (hasCloud() ? 30 : 5) + (techCount > 4 ? 10 : 0) + (isProduct ? 8 : 0)),
      severity: "High",
      confidence: 70 + Math.min(15, Math.round(techCount * 1.5)),
      color: "#F59E0B",
      description: "Cloud platforms (AWS, GCP, Azure), containerization (Docker, K8s), and DevOps practices are increasingly expected.",
      preparationAdvice: "Get hands-on with AWS/GCP free tier. Learn Docker basics. Understand CI/CD pipelines.",
      estimatedImpact: "High for cloud-native and infrastructure roles.",
    },
    {
      id: "aiml",
      title: "Weak AI/ML Knowledge",
      icon: "BrainCircuit",
      score: Math.min(88, 15 + (hasAI() ? 35 : 5) + (techCount > 4 ? 10 : 0) + (innovationGrade ?? 50) * 0.2),
      severity: "Medium",
      confidence: 72 + Math.min(12, Math.round(techCount)),
      color: "#3B82F6",
      description: "AI/ML basics, model evaluation, data preprocessing, and understanding of ML pipelines are increasingly tested.",
      preparationAdvice: "Understand supervised vs unsupervised learning, evaluation metrics, feature engineering, and basic deep learning.",
      estimatedImpact: "Medium-High for AI/ML roles. Growing in importance for all roles.",
    },
    {
      id: "debugging",
      title: "Weak Debugging Skills",
      icon: "Bug",
      score: Math.min(82, 30 + (techCount > 3 ? 15 : 5) + (hasDSA() ? 12 : 0) + baseScore(name) * 0.15),
      severity: "High",
      confidence: 72 + Math.min(10, Math.round(techCount * 0.8)),
      color: "#F59E0B",
      description: "Debugging rounds test ability to read, understand, and fix unfamiliar code under time pressure.",
      preparationAdvice: "Practice debugging unfamiliar code. Read error messages carefully. Use systematic elimination.",
      estimatedImpact: "High. Debugging is a core skill tested in practical rounds.",
    },
    {
      id: "confidence",
      title: "Low Confidence",
      icon: "Zap",
      score: Math.min(80, 35 + (cultureGrade ?? 50) * 0.25 + (commGrade ?? 50) * 0.2 + (teamSize > 1 ? 10 : 0)),
      severity: "Medium",
      confidence: 65 + Math.min(12, Math.round((cultureGrade ?? 50) * 0.12)),
      color: "#3B82F6",
      description: "Low confidence manifests as hesitation, lack of conviction, and inability to articulate ideas clearly.",
      preparationAdvice: "Practice mock interviews daily. Record yourself. Build confidence through peer presentations.",
      estimatedImpact: "Medium. Affects overall interview performance across all rounds.",
    },
    {
      id: "timeManagement",
      title: "Poor Time Management",
      icon: "Clock",
      score: Math.min(78, 35 + (interviewDifficulty ?? 50) * 0.2 + (isProduct ? 15 : 5) + baseScore(name) * 0.15),
      severity: "Medium",
      confidence: 68 + Math.min(10, Math.round((interviewDifficulty ?? 50) * 0.1)),
      color: "#3B82F6",
      description: "Candidates run out of time during coding rounds, fail to prioritize questions, or spend too long on one problem.",
      preparationAdvice: "Practice timed problem-solving. Learn to recognize when to move on. Use the 80-20 rule.",
      estimatedImpact: "Medium. Time management failures can derail otherwise strong performances.",
    },
    {
      id: "git",
      title: "Weak Git/GitHub",
      icon: "GitCommit",
      score: Math.min(80, 20 + (techCount > 2 ? 20 : 5) + (productsCount > 0 ? 10 : 0) + baseScore(name) * 0.15),
      severity: "Medium",
      confidence: 70 + Math.min(10, Math.round(techCount)),
      color: "#3B82F6",
      description: "Version control is fundamental. An empty or inactive GitHub is a major red flag for recruiters.",
      preparationAdvice: "Push all projects to GitHub. Learn branching, merging, pull requests, and contribute to open source.",
      estimatedImpact: "Medium-High. GitHub serves as your technical portfolio.",
    },
    {
      id: "companyResearch",
      title: "Lack of Company Research",
      icon: "Search",
      score: Math.min(90, 40 + (brandGrade ?? 50) * 0.3 + (productsCount > 1 ? 10 : 0) + baseScore(name) * 0.25),
      severity: "High",
      confidence: 82 + Math.min(10, Math.round((brandGrade ?? 50) * 0.1)),
      color: "#F59E0B",
      description: "Not knowing the company's products, values, recent news, or competitors is a common reason for rejection.",
      preparationAdvice: "Research the company thoroughly — products, recent news, culture, competitors, and leadership on LinkedIn.",
      estimatedImpact: "High. Interviewers expect you to know why you want to join their company specifically.",
    },
  ];

  for (const cat of categories) {
    const s = cat.score;
    if (s >= 75) cat.severity = "Critical";
    else if (s >= 60) cat.severity = "High";
    else if (s >= 40) cat.severity = "Medium";
    else cat.severity = "Low";

    const conf = cat.confidence;
    if (conf >= 85) cat.confidence = Math.min(98, conf);
    cat.confidence = Math.min(99, Math.max(40, cat.confidence));
    cat.score = Math.min(99, Math.max(1, cat.score));
  }

  return categories.sort((a, b) => b.score - a.score);
}

export function calculateReadiness(categories: FailureCategory[]): number {
  const avgScore = categories.reduce((sum, c) => sum + c.score, 0) / categories.length;
  const readiness = Math.max(0, 100 - avgScore * 0.9);
  return Math.round(Math.min(100, Math.max(5, readiness)));
}

export function getReadinessLabel(score: number): string {
  if (score >= 80) return "Excellent";
  if (score >= 60) return "Good";
  if (score >= 40) return "Average";
  return "Needs Improvement";
}

export function getReadinessColor(score: number): string {
  if (score >= 80) return "#10B981";
  if (score >= 60) return "#F59E0B";
  if (score >= 40) return "#F97316";
  return "#EF4444";
}

export function generateTimeline(categories: FailureCategory[]): WeekPlan[] {
  const top = categories.slice(0, 8);

  const weeks: WeekPlan[] = [
    {
      week: 1,
      title: "Foundation & Communication",
      items: [
        "Resume optimization — quantify achievements",
        "LinkedIn profile update",
        "Practice communication — record yourself daily",
        "Research target companies thoroughly",
      ],
    },
    {
      week: 2,
      title: "Technical Fundamentals",
      items: [],
    },
    {
      week: 3,
      title: "Deep Practice",
      items: [],
    },
    {
      week: 4,
      title: "Mock Interviews & Revision",
      items: [
        "Full-length mock interviews (technical + HR)",
        "STAR story preparation (8-10 scenarios)",
        "Company-specific preparation",
        "HR question preparation",
        "Final DSA revision",
      ],
    },
  ];

  const hasSQL = top.some((c) => c.id === "sql");
  const hasDSA = top.some((c) => c.id === "dsa");
  const hasDBMS = top.some((c) => c.id === "dbms");
  const hasProjects = top.some((c) => c.id === "projects");
  const hasGit = top.some((c) => c.id === "git");
  const hasOS = top.some((c) => c.id === "os");
  const hasNetworks = top.some((c) => c.id === "networks");
  const hasSystemDesign = top.some((c) => c.id === "systemDesign");

  if (hasDSA) weeks[1].items.push("DSA — Arrays, Strings, Trees (50 problems)");
  if (hasSQL) weeks[1].items.push("SQL — JOINS, Aggregations, Window Functions");
  if (hasDBMS) weeks[1].items.push("DBMS — Normalization, Indexing, Transactions");
  if (hasOS) weeks[1].items.push("OS — Processes, Memory, Concurrency");
  if (hasNetworks) weeks[1].items.push("Networks — TCP/IP, HTTP, DNS");

  if (hasProjects) weeks[2].items.push("Build one full-stack project — deploy it");
  if (hasGit) weeks[2].items.push("Git/GitHub — push projects, contribute to open source");
  if (hasSystemDesign) weeks[2].items.push("System Design — scalability, databases, caching");
  weeks[2].items.push("Aptitude practice — 30 min daily");

  if (weeks[1].items.length === 0) weeks[1].items.push("Review language fundamentals (OOPS, collections)");
  if (weeks[2].items.length === 0) weeks[2].items.push("Practice problem-solving daily");

  return weeks;
}

export function generateCommonMistakes(profile: Record<string, unknown>): CommonMistake[] {
  const all: CommonMistake[] = [
    { id: "copy-resume", text: "Using a generic copy-paste resume", detail: "Resume not tailored to the company or role." },
    { id: "no-github", text: "Empty or inactive GitHub profile", detail: "Recruiters check GitHub to assess coding activity." },
    { id: "weak-linkedin", text: "Weak LinkedIn profile", detail: "No profile picture, summary, or recommendations." },
    { id: "no-star", text: "No STAR method in answers", detail: "Answers lack Situation, Task, Action, Result structure." },
    { id: "cant-explain", text: "Cannot explain own projects", detail: "Unable to describe architecture, challenges, or impact." },
    { id: "memorized", text: "Memorized answers without understanding", detail: "Interviewers probe deeper — memorization fails." },
    { id: "body-language", text: "Poor body language in interviews", detail: "Lack of eye contact, fidgeting, or monotone delivery." },
    { id: "no-research", text: "No company research done", detail: "Cannot answer 'Why do you want to join us?'" },
    { id: "no-questions", text: "No questions for the interviewer", detail: "Not asking thoughtful questions signals disinterest." },
    { id: "late-arrival", text: "Late interview arrival", detail: "Arriving late creates a poor first impression." },
    { id: "overconfidence", text: "Overconfidence or arrogance", detail: "Dismissive attitude toward interviewers or problems." },
    { id: "weak-answers", text: "Vague, unstructured answers", detail: "Answers lack specifics, data, or concrete examples." },
  ];

  const skills = countListItems("skill_sets", profile);
  const filtered = all.map((m) => {
    if (m.id === "no-github" && skills > 5)
      return { ...m, detail: m.detail + " (more critical given the technical nature of this role)" };
    if (m.id === "no-research" && skills > 3)
      return { ...m, detail: m.detail + " — especially important for this company." };
    return m;
  });

  return filtered;
}

export function generateImprovementTips(categories: FailureCategory[]): ImprovementTip[] {
  const top = categories.slice(0, 6);
  const tips: ImprovementTip[] = [
    { id: "sql-joins", text: "Improve SQL joins and window functions", category: "Technical" },
    { id: "speak-daily", text: "Practice speaking about projects daily", category: "Communication" },
    { id: "build-project", text: "Build one end-to-end project and deploy it", category: "Projects" },
    { id: "star-stories", text: "Prepare 8-10 STAR stories for behavioral rounds", category: "Behavioral" },
    { id: "dsa-100", text: "Solve 100 DSA problems across key topics", category: "Technical" },
    { id: "optimize-resume", text: "Optimize resume with quantified achievements", category: "Resume" },
    { id: "learn-company", text: "Research company products, culture, and recent news", category: "Research" },
    { id: "mock-interviews", text: "Complete 5+ mock interviews before the real one", category: "Preparation" },
    { id: "linkedin-profile", text: "Update LinkedIn with projects and recommendations", category: "Branding" },
    { id: "git-activity", text: "Push code to GitHub daily for 30 days", category: "Technical" },
    { id: "aptitude-daily", text: "Practice aptitude questions for 30 minutes daily", category: "Aptitude" },
    { id: "system-design", text: "Study system design — scalability, databases, trade-offs", category: "Technical" },
  ];

  return tips.filter((t) => {
    if (t.id === "sql-joins" && !top.some((c) => c.id === "sql")) return false;
    if (t.id === "dsa-100" && !top.some((c) => c.id === "dsa")) return false;
    if (t.id === "system-design" && !top.some((c) => c.id === "systemDesign")) return false;
    return true;
  });
}

export function generateAIInsight(
  companyName: string,
  categories: FailureCategory[],
  readiness: number,
): string {
  const top = categories.slice(0, 3);
  const weakAreas = top.map((c) => c.title.toLowerCase());

  const strengthAreas = categories
    .slice()
    .sort((a, b) => a.score - b.score)
    .slice(0, 2)
    .map((c) => c.title.toLowerCase());

  const hasTechnicalStrength = strengthAreas.some(
    (s) => s.includes("programming") || s.includes("dsa") || s.includes("sql") || s.includes("problem"),
  );

  const hasCommunicationIssue = weakAreas.some(
    (s) => s.includes("communication") || s.includes("behavioral") || s.includes("confidence"),
  );

  const hasProjectIssue = weakAreas.some(
    (s) => s.includes("project") || s.includes("resume") || s.includes("internship"),
  );

  let parts: string[] = [];

  if (hasTechnicalStrength) {
    parts.push(`Candidates applying to ${companyName} are often technically well-prepared`);
  } else {
    parts.push(`Candidates applying to ${companyName} need stronger technical preparation`);
  }

  if (hasCommunicationIssue) {
    parts.push("but many fail because they struggle to articulate their thought process clearly during interviews");
  } else if (hasProjectIssue) {
    parts.push("but many are rejected because their resumes lack real-world projects or internship experience");
  } else {
    parts.push("but they underestimate the depth of preparation required for this company's interview process");
  }

  const topArea = weakAreas[0] ?? "communication";
  parts.push(`The single biggest gap is ${topArea}`);

  if (readiness < 50) {
    parts.push("— candidates need significant improvement across multiple dimensions to be competitive here");
  } else if (readiness < 70) {
    parts.push("— focused preparation on the weakest areas can make candidates highly competitive");
  } else {
    parts.push("— candidates are already well-prepared and should focus on refining their interview delivery");
  }

  return parts.join(". ") + ".";
}

export function generateChecklist(): ChecklistItem[] {
  return [
    { id: "resume", label: "Resume reviewed and optimized", checked: false },
    { id: "linkedin", label: "LinkedIn profile updated with projects", checked: false },
    { id: "github", label: "GitHub active with recent commits", checked: false },
    { id: "projects", label: "Projects deployed and accessible", checked: false },
    { id: "aptitude", label: "Aptitude skills revised", checked: false },
    { id: "sql", label: "SQL practiced (joins, aggregations, window functions)", checked: false },
    { id: "dsa", label: "DSA fundamentals revised (arrays, trees, DP)", checked: false },
    { id: "behavioral", label: "Behavioral answers prepared with STAR method", checked: false },
    { id: "mock", label: "Mock interview completed", checked: false },
    { id: "company-research", label: "Company thoroughly researched", checked: false },
    { id: "hr-questions", label: "HR questions prepared (strengths, weaknesses, goals)", checked: false },
    { id: "star-stories", label: "8-10 STAR stories prepared", checked: false },
    { id: "communication", label: "Communication practice done (recorded sessions)", checked: false },
    { id: "time-mgmt", label: "Time management strategy planned", checked: false },
  ];
}

export const CHECKLIST_STORAGE_KEY = "placement-checklist";

export function loadChecklist(): ChecklistItem[] {
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return generateChecklist();
    const saved = JSON.parse(raw) as ChecklistItem[];
    const defaultItems = generateChecklist();
    return defaultItems.map((item) => {
      const savedItem = saved.find((s) => s.id === item.id);
      return savedItem ? { ...item, checked: savedItem.checked } : item;
    });
  } catch {
    return generateChecklist();
  }
}

export function saveChecklist(items: ChecklistItem[]): void {
  try {
    localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(items));
  } catch {
  }
}

export function compareCompanies(
  primary: FailureCategory[],
  secondary: FailureCategory[],
): Array<{
  id: string;
  title: string;
  primaryScore: number;
  secondaryScore: number;
  diff: number;
}> {
  return primary.map((pc) => {
    const sc = secondary.find((s) => s.id === pc.id);
    return {
      id: pc.id,
      title: pc.title,
      primaryScore: pc.score,
      secondaryScore: sc?.score ?? 50,
      diff: (sc?.score ?? 50) - pc.score,
    };
  }).sort((a, b) => b.primaryScore - a.primaryScore);
}

export function generateComparisonInsight(
  companyA: string,
  companyB: string,
  data: Array<{ id: string; title: string; primaryScore: number; secondaryScore: number; diff: number }>,
): string {
  const bigDiff = data.filter((d) => Math.abs(d.diff) > 20).slice(0, 2);
  if (bigDiff.length === 0) {
    return `${companyA} and ${companyB} have similar failure profiles, suggesting candidates face comparable challenges across both companies.`;
  }
  const areas = bigDiff.map((d) => d.title.toLowerCase()).join(" and ");
  const direction = bigDiff[0].diff > 0
    ? `${companyB} candidates struggle more with ${areas}`
    : `${companyA} candidates face higher barriers in ${areas}`;
  return `While both companies have high standards, ${direction}. Candidates should calibrate their preparation strategy accordingly.`;
}
