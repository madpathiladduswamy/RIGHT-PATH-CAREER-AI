import { useEffect, useState, useCallback, useMemo } from "react";
import type {
  AppScreen,
  CareerPathRecommendation,
  CareerRoadmap,
  DailyTask,
  MentorMessage,
  NavTab,
  StudentProfile,
} from "../types/career";

const STORAGE_KEY = "pathly_ai_2_state_v1";

export interface CareerOSState {
  screen: AppScreen;
  activeTab: NavTab;
  profile: StudentProfile;
  recommendations: CareerPathRecommendation[];
  selectedCareer: CareerPathRecommendation | null;
  roadmap: CareerRoadmap | null;
  completedTaskIds: string[];
  taskCompletionDates: Record<string, string>; // taskId -> YYYY-MM-DD
  mentorMessages: MentorMessage[];
}

export const DEFAULT_PROFILE: StudentProfile = {
  displayName: "",
  educationLevel: "Undergraduate / College",
  academicYear: "Year 2",
  fieldOfStudy: "",
  interests: [],
  currentSkills: [],
  experienceLevel: "Some Basics",
  careerGoalsInput: "",
  dailyTime: "45 min",
  learningStyle: "Hands-on Projects",
};

const INITIAL_STATE: CareerOSState = {
  screen: "welcome",
  activeTab: "home",
  profile: DEFAULT_PROFILE,
  recommendations: [],
  selectedCareer: null,
  roadmap: null,
  completedTaskIds: [],
  taskCompletionDates: {},
  mentorMessages: [],
};

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function loadPersistedState(): CareerOSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<CareerOSState>;

    // Ensure valid screen restoration after refresh
    let screen: AppScreen = parsed.screen || "welcome";
    if (screen === "app" && (!parsed.selectedCareer || !parsed.roadmap)) {
      screen = parsed.recommendations && parsed.recommendations.length > 0 ? "discovery" : "welcome";
    }

    return {
      screen,
      activeTab: parsed.activeTab || "home",
      profile: { ...DEFAULT_PROFILE, ...(parsed.profile || {}) },
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
      selectedCareer: parsed.selectedCareer || null,
      roadmap: parsed.roadmap || null,
      completedTaskIds: Array.isArray(parsed.completedTaskIds) ? parsed.completedTaskIds : [],
      taskCompletionDates:
        parsed.taskCompletionDates && typeof parsed.taskCompletionDates === "object"
          ? parsed.taskCompletionDates
          : {},
      mentorMessages: Array.isArray(parsed.mentorMessages) ? parsed.mentorMessages : [],
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function useCareerOS() {
  const [state, setState] = useState<CareerOSState>(loadPersistedState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error("Failed to persist PATHLY state:", err);
    }
  }, [state]);

  const setScreen = useCallback((screen: AppScreen) => {
    setState((prev) => ({ ...prev, screen }));
  }, []);

  const setActiveTab = useCallback((activeTab: NavTab) => {
    setState((prev) => ({ ...prev, activeTab }));
  }, []);

  const updateProfile = useCallback((profile: StudentProfile) => {
    setState((prev) => ({ ...prev, profile }));
  }, []);

  const setRecommendations = useCallback((recommendations: CareerPathRecommendation[]) => {
    setState((prev) => ({ ...prev, recommendations }));
  }, []);

  const selectCareerAndRoadmap = useCallback(
    (career: CareerPathRecommendation, roadmap: CareerRoadmap) => {
      setState((prev) => ({
        ...prev,
        selectedCareer: career,
        roadmap,
        completedTaskIds: [],
        taskCompletionDates: {},
        screen: "app",
        activeTab: "roadmap",
      }));
    },
    []
  );

  const replaceRoadmap = useCallback((roadmap: CareerRoadmap) => {
    setState((prev) => ({
      ...prev,
      roadmap,
      completedTaskIds: [],
      taskCompletionDates: {},
    }));
  }, []);

  const toggleTask = useCallback((taskId: string) => {
    const today = getTodayDateString();
    setState((prev) => {
      const exists = prev.completedTaskIds.includes(taskId);
      const completedTaskIds = exists
        ? prev.completedTaskIds.filter((id) => id !== taskId)
        : [...prev.completedTaskIds, taskId];
      const nextDates = { ...prev.taskCompletionDates };
      if (exists) {
        delete nextDates[taskId];
      } else {
        nextDates[taskId] = today;
      }
      return {
        ...prev,
        completedTaskIds,
        taskCompletionDates: nextDates,
      };
    });
  }, []);

  const appendMentorMessages = useCallback((newMessages: MentorMessage[]) => {
    setState((prev) => ({
      ...prev,
      mentorMessages: [...prev.mentorMessages, ...newMessages],
    }));
  }, []);

  const clearMentorHistory = useCallback(() => {
    setState((prev) => ({ ...prev, mentorMessages: [] }));
  }, []);

  const resetProgressOnly = useCallback(() => {
    setState((prev) => ({
      ...prev,
      completedTaskIds: [],
      taskCompletionDates: {},
    }));
  }, []);

  const resetEverything = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
  }, []);

  const derived = useMemo(() => {
    const allTasks: DailyTask[] = state.roadmap
      ? state.roadmap.weeks.flatMap((w) => w.tasks).sort((a, b) => a.dayNumber - b.dayNumber)
      : [];
    const completedSet = new Set(state.completedTaskIds);
    const totalTasks = allTasks.length;
    const completedCount = allTasks.filter((t) => completedSet.has(t.id)).length;
    const overallProgress = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

    // Determine current roadmap week from first uncompleted task (or Week 4 if done)
    const nextUncompletedTask = allTasks.find((t) => !completedSet.has(t.id)) || null;
    const currentWeekNumber = nextUncompletedTask
      ? nextUncompletedTask.weekNumber
      : state.roadmap?.weeks[state.roadmap.weeks.length - 1]?.weekNumber || 1;

    // Today's queue: next up to 2 uncompleted tasks from the current focus window
    const todaysTasks = allTasks.filter((t) => !completedSet.has(t.id)).slice(0, 2);

    // Completed today count
    const todayStr = getTodayDateString();
    const completedTodayTasks = allTasks.filter(
      (t) => completedSet.has(t.id) && state.taskCompletionDates[t.id] === todayStr
    );

    return {
      allTasks,
      completedSet,
      totalTasks,
      completedCount,
      overallProgress,
      currentWeekNumber,
      nextUncompletedTask,
      todaysTasks,
      completedTodayTasks,
    };
  }, [state.roadmap, state.completedTaskIds, state.taskCompletionDates]);

  return {
    state,
    derived,
    setScreen,
    setActiveTab,
    updateProfile,
    setRecommendations,
    selectCareerAndRoadmap,
    replaceRoadmap,
    toggleTask,
    appendMentorMessages,
    clearMentorHistory,
    resetProgressOnly,
    resetEverything,
  };
}
