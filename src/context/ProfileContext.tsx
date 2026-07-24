import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import type { AnalysisResult } from "@/lib/resumeAnalysis";
import { buildStudentProfile, type StudentProfile } from "@/lib/studentProfile";

const STORAGE_KEY = "global-student-profile";
const STORAGE_RESULT_KEY = "global-analysis-result";

interface ProfileContextType {
  profile: StudentProfile | null;
  analysisResult: AnalysisResult | null;
  hasProfile: boolean;
  setProfile: (result: AnalysisResult, fileName: string) => void;
  updateProfile: (result: AnalysisResult) => void;
  clearProfile: () => void;
}

const ProfileContext = createContext<ProfileContextType | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<StudentProfile | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const storedResult = localStorage.getItem(STORAGE_RESULT_KEY);
      if (stored) {
        setProfileState(JSON.parse(stored) as StudentProfile);
      }
      if (storedResult) {
        setAnalysisResult(JSON.parse(storedResult) as AnalysisResult);
      }
    } catch {
      // corrupted data — ignore
    }
  }, []);

  const persist = useCallback((p: StudentProfile, r: AnalysisResult | null) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
      if (r) localStorage.setItem(STORAGE_RESULT_KEY, JSON.stringify(r));
    } catch {
      // storage full — silently fail
    }
  }, []);

  const setProfile = useCallback(
    (result: AnalysisResult, fileName: string) => {
      const p = buildStudentProfile(result);
      setProfileState(p);
      setAnalysisResult(result);
      persist(p, result);
    },
    [persist],
  );

  const updateProfile = useCallback(
    (result: AnalysisResult) => {
      const p = buildStudentProfile(result);
      setProfileState(p);
      setAnalysisResult(result);
      persist(p, result);
    },
    [persist],
  );

  const clearProfile = useCallback(() => {
    setProfileState(null);
    setAnalysisResult(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STORAGE_RESULT_KEY);
    } catch {
      // ignore
    }
  }, []);

  return (
    <ProfileContext.Provider
      value={{
        profile,
        analysisResult,
        hasProfile: profile !== null,
        setProfile,
        updateProfile,
        clearProfile,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile(): ProfileContextType {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used within a ProfileProvider");
  return ctx;
}
