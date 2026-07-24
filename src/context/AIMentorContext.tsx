import { createContext, useContext, useState, useCallback, useRef, useEffect, type ReactNode } from "react";
import type { MentorMessage, MentorContext, MentorMode } from "@/lib/aiMentor";
import { getAiAdapter, buildSystemPrompt, generateRecommendedQuestions, loadChatHistory, saveChatHistory, generateChatId, useBackend } from "@/lib/aiMentor";
import { useCompany } from "./CompanyContext";
import { useProfile } from "./ProfileContext";
import { getRolesForCompany } from "@/data/companyRoles";
import { getInterviewJourney } from "@/data/interviewJourney";
import type { CompanyRole } from "@/data/companyRoles";

interface AIMentorContextValue {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  mode: MentorMode;
  setMode: (m: MentorMode) => void;
  messages: MentorMessage[];
  isStreaming: boolean;
  sendMessage: (content: string) => Promise<void>;
  clearChat: () => void;
  recommendedQuestions: string[];
  ctx: MentorContext;
}

const AIMentorContext = createContext<AIMentorContextValue | null>(null);

function readSelectedRole() {
  try {
    const raw = localStorage.getItem("selected-role");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AIMentorProvider({ children }: { children: ReactNode }) {
  const { selected } = useCompany();
  const { profile: studentProfile, analysisResult } = useProfile();

  const [isOpen, setIsOpen] = useState(false);
  const [currentMode, setCurrentMode] = useState<MentorMode>("general");
  const [messages, setMessages] = useState<MentorMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [messagesLoaded, setMessagesLoaded] = useState(false);

  // Load chat history when company changes
  useEffect(() => {
    if (!selected) return;
    const history = loadChatHistory(selected.companyId);
    if (history.length > 0) {
      setMessages(history);
    } else {
      const name = studentProfile?.fullName ?? "there";
      const company = selected.companyName;
      const role = readSelectedRole();
      const roleText = role ? `✓ ${role.roleName}` : "";
      const resumeText = studentProfile ? "✓ Your Resume" : "";
      const matchText = studentProfile ? "✓ Resume Match" : "";
      const gapText = studentProfile ? "✓ Skill Gap" : "";

      const welcome: MentorMessage = {
        id: generateChatId(),
        role: "assistant",
        content: `👋 Hi ${name}! I'm your AI Placement Mentor.\n\nI already know\n✓ ${company}\n${roleText}${resumeText ? `\n${resumeText}` : ""}${matchText ? `\n${matchText}` : ""}${gapText ? `\n${gapText}` : ""}\n\nAsk me anything about interviews, skills, resume, or career planning.`,
      };
      setMessages([welcome]);
    }
    setMessagesLoaded(true);
  }, [selected?.companyId]);

  // Save chat history when messages change
  useEffect(() => {
    if (!messagesLoaded || !selected) return;
    saveChatHistory(selected.companyId, messages);
  }, [messages, messagesLoaded, selected]);

  // Build context object
  const ctx = buildMentorContext(selected, studentProfile, analysisResult);

  // Activate backend adapter for LangGraph orchestration
  useEffect(() => {
    useBackend(() => ctxRef.current);
  }, []);

  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;

  const recommendedQuestions = generateRecommendedQuestions(ctx, currentMode);

  const modeRef = useRef(currentMode);
  modeRef.current = currentMode;
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const sendMessage = useCallback(async (content: string) => {
    const userMsg: MentorMessage = { id: generateChatId(), role: "user", content };
    setMessages((prev) => [...prev, userMsg]);
    setIsStreaming(true);

    const adapter = getAiAdapter();
    const systemPrompt = buildSystemPrompt(ctx, modeRef.current);
    const allMessages = [...messagesRef.current, userMsg];

    const assistantId = generateChatId();
    const assistantMsg: MentorMessage = { id: assistantId, role: "assistant", content: "" };
    setMessages((prev) => [...prev, assistantMsg]);

    try {
      const generator = adapter.sendMessage(allMessages, systemPrompt, ctx);
      let full = "";
      for await (const chunk of generator) {
        full += chunk.text;
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: full } : m)),
        );
      }
    } catch (err) {
      console.error("Mentor error:", err);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: "Sorry, I encountered an error. Please try again." }
            : m,
        ),
      );
    } finally {
      setIsStreaming(false);
    }
  }, [ctx]);

  const clearChat = useCallback(() => {
    if (selected) {
      saveChatHistory(selected.companyId, []);
    }
    setMessages([]);
    setMessagesLoaded(false);
    setTimeout(() => setMessagesLoaded(true), 0);
  }, [selected]);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((p) => !p), []);
  const setMode = useCallback((m: MentorMode) => setCurrentMode(m), []);

  return (
    <AIMentorContext.Provider
      value={{
        isOpen, open, close, toggle,
        mode: currentMode, setMode,
        messages, isStreaming,
        sendMessage, clearChat,
        recommendedQuestions,
        ctx,
      }}
    >
      {children}
    </AIMentorContext.Provider>
  );
}

export function useAIMentor(): AIMentorContextValue {
  const ctx = useContext(AIMentorContext);
  if (!ctx) throw new Error("useAIMentor must be used within AIMentorProvider");
  return ctx;
}

// ── Context assembler ────────────────────────────────────────────────────

function buildMentorContext(
  selected: { companyId: number; companyName: string; logoUrl: string } | null,
  studentProfile: any,
  analysisResult: any,
): MentorContext {
  let roleData = null;
  if (selected) {
    const roles = getRolesForCompany(selected.companyId);
    const selectedRole = readSelectedRole();
    if (selectedRole) {
      roleData = roles.find((r: CompanyRole) => r.roleName === selectedRole.roleName) ?? null;
    }
  }

  let resumeContext = null;
  if (studentProfile) {
    const feedback = analysisResult?.aiFeedback;
    resumeContext = {
      fullName: studentProfile.fullName,
      skills: studentProfile.skills,
      overallScore: studentProfile.overallScore,
      atsScore: studentProfile.atsScore,
      readinessLevel: studentProfile.placementReadinessLevel,
      education: studentProfile.education,
      experience: studentProfile.experience,
      projectsCount: studentProfile.projectsCount,
      certifications: studentProfile.certifications,
      strengths: getList(feedback, "strengths", "topStrengths"),
      weaknesses: getList(feedback, "weaknesses", "topWeaknesses"),
      gaps: analysisResult?.gapAnalysis?.topMissingSkills ?? [],
      rawText: analysisResult?.parsed?.rawText ?? "",
    };
  }

  let interviewContext = null;
  if (selected && roleData) {
    const journey = getInterviewJourney(selected.companyId, roleData.roleName);
    if (journey && journey.stages.length > 0) {
      const firstStage = journey.stages[0];
      interviewContext = {
        stageTitle: firstStage.title,
        stageId: firstStage.id,
        overallDifficulty: journey.summary.overallDifficulty,
        totalRounds: journey.summary.totalRounds,
        estimatedSuccessProbability: journey.summary.expectedSuccessRate,
        currentStageTopics: firstStage.topics,
        failureReasons: journey.failureReasons,
      };
    }
  }

  let companyContext = null;
  if (selected) {
    companyContext = {
      companyId: selected.companyId,
      name: selected.companyName,
      shortName: "",
      logoUrl: selected.logoUrl,
      category: "",
      companyType: "",
      profile: {},
    };
  }

  let skillsContext = null;
  if (analysisResult) {
    const matched = analysisResult.skillMatches?.filter((s: any) => s.status === "Matched").map((s: any) => s.skill) ?? [];
    const missing = analysisResult.gapAnalysis?.topMissingSkills ?? [];
    const weak = analysisResult.skillMatches?.filter((s: any) => s.status === "Weak").map((s: any) => s.skill) ?? [];
    skillsContext = {
      matched,
      missing,
      weak,
      learningPlan: [],
    };
  }

  return {
    company: companyContext,
    resume: resumeContext,
    role: roleData ? {
      roleName: roleData.roleName,
      category: roleData.category,
      difficulty: roleData.difficulty,
      salaryBand: roleData.salaryBand,
      requiredSkills: roleData.requiredSkills,
      recommendedSkills: roleData.recommendedSkills,
      careerGrowth: roleData.careerGrowth,
      futureDemand: roleData.futureDemand,
    } : null,
    interview: interviewContext,
    skills: skillsContext,
  };
}

function getProfileName(p: any): string {
  return p?.fullName ?? "there";
}

function getList(obj: any, ...keys: string[]): string[] {
  if (!obj) return [];
  for (const key of keys) {
    if (Array.isArray(obj[key])) return obj[key];
  }
  return [];
}
