import { useState } from "react";
import {
  AlertTriangle,
  Check,
  Compass,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  X,
} from "lucide-react";
import type {
  CareerPathRecommendation,
  CareerRoadmap,
  DailyTimeOption,
  LearningStyleOption,
  SkillLevelOption,
  StudentProfile,
} from "../types/career";
import { generateRoadmap } from "../services/api";

interface ProfileViewProps {
  profile: StudentProfile;
  career: CareerPathRecommendation;
  completedCount: number;
  totalTasks: number;
  overallProgress: number;
  onUpdateProfile: (profile: StudentProfile) => void;
  onReplaceRoadmap: (roadmap: CareerRoadmap) => void;
  onExploreCareers: () => void;
  onResetProgressOnly: () => void;
  onResetEverything: () => void;
}

const DAILY_TIME_OPTIONS: DailyTimeOption[] = ["20 min", "45 min", "1 hour", "2+ hours"];
const LEARNING_STYLE_OPTIONS: LearningStyleOption[] = [
  "Hands-on Projects",
  "Video & Visuals",
  "Structured Reading",
  "Mixed Practice",
];
const EXPERIENCE_LEVELS: SkillLevelOption[] = [
  "Complete Beginner",
  "Some Basics",
  "Intermediate",
  "Advanced",
];

export function ProfileView({
  profile,
  career,
  completedCount,
  totalTasks,
  overallProgress,
  onUpdateProfile,
  onReplaceRoadmap,
  onExploreCareers,
  onResetProgressOnly,
  onResetEverything,
}: ProfileViewProps) {
  const [draft, setDraft] = useState<StudentProfile>(profile);
  const [newInterest, setNewInterest] = useState("");
  const [newSkill, setNewSkill] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);
  const [rebuilding, setRebuilding] = useState(false);
  const [rebuildError, setRebuildError] = useState<string | null>(null);
  const [confirmMode, setConfirmMode] = useState<"none" | "progress" | "all">("none");

  const handleSave = () => {
    onUpdateProfile({
      ...draft,
      displayName: draft.displayName.trim() || "Student",
      fieldOfStudy: draft.fieldOfStudy.trim() || "General Studies",
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleSaveAndRebuildRoadmap = async () => {
    const cleanProfile: StudentProfile = {
      ...draft,
      displayName: draft.displayName.trim() || "Student",
      fieldOfStudy: draft.fieldOfStudy.trim() || "General Studies",
    };
    onUpdateProfile(cleanProfile);
    setRebuilding(true);
    setRebuildError(null);
    try {
      const nextRoadmap = await generateRoadmap(cleanProfile, career);
      onReplaceRoadmap(nextRoadmap);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setRebuildError(
        err instanceof Error ? err.message : "Could not rebuild roadmap with updated profile."
      );
    } finally {
      setRebuilding(false);
    }
  };

  const addTag = (
    field: "interests" | "currentSkills",
    value: string,
    clearFn: (v: string) => void
  ) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (!draft[field].includes(trimmed)) {
      setDraft({ ...draft, [field]: [...draft[field], trimmed] });
    }
    clearFn("");
  };

  const removeTag = (field: "interests" | "currentSkills", value: string) => {
    setDraft({
      ...draft,
      [field]: draft[field].filter((item) => item !== value),
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2 pb-6 border-b border-white/10">
        <p className="text-xs font-medium text-[#36B5A2]">Profile & Settings</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Your learning profile
        </h1>
        <p className="text-sm text-slate-300">
          Update your interests, skills, daily availability, or career direction anytime.
        </p>
      </div>

      {/* Current Progress & Career Summary */}
      <section className="rounded-2xl bg-[#1D3345] border border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-slate-400">Active Career Goal</div>
          <div className="font-display font-bold text-lg text-white">{career.title}</div>
          <div className="text-xs text-slate-300 tabular-nums">
            Progress: {completedCount} / {totalTasks} tasks ({overallProgress}%)
          </div>
        </div>
        <button
          type="button"
          onClick={onExploreCareers}
          className="min-h-[44px] px-4 rounded-xl bg-[#101C2C] border border-white/15 hover:border-[#36B5A2] text-xs font-semibold text-white inline-flex items-center gap-2 transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <Compass className="w-4 h-4 text-[#36B5A2]" />
          <span>Re-run Career Discovery</span>
        </button>
      </section>

      {/* Editable Profile Form */}
      <section className="rounded-2xl bg-[#1D3345] border border-white/10 p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="prof-name" className="block text-xs font-medium text-slate-300">
              Display name
            </label>
            <input
              id="prof-name"
              type="text"
              value={draft.displayName}
              onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
              maxLength={50}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#101C2C] border border-white/15 text-sm text-white focus:outline-none focus:border-[#36B5A2]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-study" className="block text-xs font-medium text-slate-300">
              Course / Field of study
            </label>
            <input
              id="prof-study"
              type="text"
              value={draft.fieldOfStudy}
              onChange={(e) => setDraft({ ...draft, fieldOfStudy: e.target.value })}
              maxLength={90}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#101C2C] border border-white/15 text-sm text-white focus:outline-none focus:border-[#36B5A2]"
            />
          </div>
        </div>

        {/* Experience Level */}
        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-300">Experience level</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {EXPERIENCE_LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setDraft({ ...draft, experienceLevel: lvl })}
                className={`min-h-[44px] px-3 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  draft.experienceLevel === lvl
                    ? "bg-[#36B5A2] border-[#36B5A2] text-[#101C2C] font-semibold"
                    : "bg-[#101C2C] border-white/10 text-slate-300 hover:border-white/25"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Daily Learning Time */}
        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-300">
            Daily learning time budget
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {DAILY_TIME_OPTIONS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setDraft({ ...draft, dailyTime: t })}
                className={`min-h-[44px] px-3 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  draft.dailyTime === t
                    ? "bg-[#36B5A2] border-[#36B5A2] text-[#101C2C] font-semibold"
                    : "bg-[#101C2C] border-white/10 text-slate-300 hover:border-white/25"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Preferred Learning Style */}
        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-300">
            Preferred learning style
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {LEARNING_STYLE_OPTIONS.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => setDraft({ ...draft, learningStyle: style })}
                className={`min-h-[44px] px-3.5 rounded-xl border text-left text-xs font-medium transition-colors cursor-pointer ${
                  draft.learningStyle === style
                    ? "bg-[#9B8AFB]/20 border-[#9B8AFB] text-white"
                    : "bg-[#101C2C] border-white/10 text-slate-300 hover:border-white/25"
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        {/* Interests */}
        <div className="space-y-2.5">
          <span className="block text-xs font-medium text-slate-300">Interests</span>
          <div className="flex flex-wrap gap-2">
            {draft.interests.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => removeTag("interests", item)}
                className="min-h-[38px] px-3 rounded-lg bg-[#101C2C] border border-[#9B8AFB]/50 text-xs text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>{item}</span>
                <X className="w-3.5 h-3.5 text-slate-400" />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newInterest}
              onChange={(e) => setNewInterest(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag("interests", newInterest, setNewInterest);
                }
              }}
              placeholder="Add an interest..."
              className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#101C2C] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#9B8AFB]"
            />
            <button
              type="button"
              onClick={() => addTag("interests", newInterest, setNewInterest)}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#101C2C] border border-white/15 text-xs text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Skills */}
        <div className="space-y-2.5">
          <span className="block text-xs font-medium text-slate-300">Current skills</span>
          <div className="flex flex-wrap gap-2">
            {draft.currentSkills.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => removeTag("currentSkills", skill)}
                className="min-h-[38px] px-3 rounded-lg bg-[#101C2C] border border-[#36B5A2]/50 text-xs text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>{skill}</span>
                <X className="w-3.5 h-3.5 text-slate-400" />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag("currentSkills", newSkill, setNewSkill);
                }
              }}
              placeholder="Add a skill..."
              className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#101C2C] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#36B5A2]"
            />
            <button
              type="button"
              onClick={() => addTag("currentSkills", newSkill, setNewSkill)}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#101C2C] border border-white/15 text-xs text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Career Notes */}
        <div className="space-y-1.5">
          <label htmlFor="prof-goals" className="block text-xs font-medium text-slate-300">
            Personal career goals note
          </label>
          <textarea
            id="prof-goals"
            rows={2}
            value={draft.careerGoalsInput}
            onChange={(e) => setDraft({ ...draft, careerGoalsInput: e.target.value })}
            maxLength={280}
            className="w-full p-3.5 rounded-xl bg-[#101C2C] border border-white/15 text-sm text-white focus:outline-none focus:border-[#36B5A2] resize-none"
          />
        </div>

        {rebuildError && <p className="text-xs text-rose-400">{rebuildError}</p>}

        {/* Save Actions */}
        <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#36B5A2] flex items-center gap-1.5">
            {savedNotice && (
              <>
                <Check className="w-4 h-4" />
                <span>Profile saved</span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={rebuilding}
              className="min-h-[44px] px-4 rounded-xl bg-[#101C2C] border border-white/15 hover:border-white/30 text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
            <button
              type="button"
              onClick={handleSaveAndRebuildRoadmap}
              disabled={rebuilding}
              className="min-h-[44px] px-4 rounded-xl bg-[#36B5A2] hover:bg-[#2ea391] text-[#101C2C] text-xs font-display font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {rebuilding ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              <span>{rebuilding ? "Rebuilding..." : "Save & Update Roadmap"}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Reset & Data Controls */}
      <section className="rounded-2xl bg-[#1D3345] border border-white/10 p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="font-display font-semibold text-base text-white">
            Progress & Reset Options
          </h2>
          <p className="text-xs text-slate-400">
            Your progress is stored locally in this browser with no account required.
          </p>
        </div>

        {confirmMode === "none" ? (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setConfirmMode("progress")}
              className="min-h-[44px] px-4 rounded-xl bg-[#101C2C] border border-white/15 hover:border-amber-400/50 text-xs font-medium text-slate-200 inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
              <span>Reset Task Progress</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmMode("all")}
              className="min-h-[44px] px-4 rounded-xl bg-[#101C2C] border border-rose-400/30 hover:border-rose-400 text-xs font-medium text-rose-200 inline-flex items-center gap-2 cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              <span>Start Over Completely</span>
            </button>
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-[#101C2C] border border-amber-400/40 space-y-3">
            <p className="text-sm text-white font-medium">
              {confirmMode === "progress"
                ? "Uncheck all completed tasks across your 30-day roadmap?"
                : "Erase your profile, selected career, roadmap, and mentor history to start fresh?"}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setConfirmMode("none")}
                className="min-h-[40px] px-4 rounded-xl border border-white/15 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmMode === "progress") {
                    onResetProgressOnly();
                  } else {
                    onResetEverything();
                  }
                  setConfirmMode("none");
                }}
                className="min-h-[40px] px-4 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold cursor-pointer"
              >
                {confirmMode === "progress" ? "Confirm Reset Progress" : "Confirm Full Reset"}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
