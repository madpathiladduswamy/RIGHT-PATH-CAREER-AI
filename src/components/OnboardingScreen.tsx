import { useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Check, Plus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type {
  DailyTimeOption,
  LearningStyleOption,
  SkillLevelOption,
  StudentProfile,
} from "../types/career";

interface OnboardingScreenProps {
  initialProfile: StudentProfile;
  onBackToWelcome: () => void;
  onComplete: (profile: StudentProfile) => void;
}

const EDUCATION_LEVELS = [
  "High School",
  "Undergraduate / College",
  "Postgraduate",
  "Fresh Graduate",
  "Self-Taught / Career Explorer",
];

const ACADEMIC_YEARS: Record<string, string[]> = {
  "High School": ["Grade 9–10", "Grade 11", "Grade 12 / Final Year"],
  "Undergraduate / College": ["Year 1", "Year 2", "Year 3", "Year 4+"],
  Postgraduate: ["Year 1", "Year 2 / Thesis"],
  "Fresh Graduate": ["Graduated < 1 year", "1–2 years out"],
  "Self-Taught / Career Explorer": ["Getting Started", "Transitioning"],
};

const INTEREST_OPTIONS = [
  "Software & Apps",
  "AI & Data",
  "UI/UX & Product Design",
  "Cybersecurity",
  "Business & Product",
  "Finance & Analytics",
  "Digital Media & Content",
  "Hardware & Engineering",
  "Science & Research",
  "Healthcare Tech",
];

const SKILL_OPTIONS = [
  "HTML & CSS",
  "JavaScript",
  "Python",
  "SQL / Spreadsheets",
  "Figma / Design",
  "Data Visualization",
  "Public Speaking",
  "Technical Writing",
  "Git & GitHub",
  "Problem Solving",
  "No technical skills yet",
];

const EXPERIENCE_LEVELS: SkillLevelOption[] = [
  "Complete Beginner",
  "Some Basics",
  "Intermediate",
  "Advanced",
];

const DAILY_TIME_OPTIONS: { value: DailyTimeOption; hint: string }[] = [
  { value: "20 min", hint: "Light daily habit" },
  { value: "45 min", hint: "Balanced focus" },
  { value: "1 hour", hint: "Steady momentum" },
  { value: "2+ hours", hint: "Accelerated pace" },
];

const LEARNING_STYLE_OPTIONS: { value: LearningStyleOption; hint: string }[] = [
  { value: "Hands-on Projects", hint: "Learn by building real things" },
  { value: "Video & Visuals", hint: "Walkthroughs and diagrams" },
  { value: "Structured Reading", hint: "Docs, guides, and notes" },
  { value: "Mixed Practice", hint: "Short lessons + exercises" },
];

const TOTAL_STEPS = 4;

const stepVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? 22 : -22,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? -22 : 22,
  }),
};

export function OnboardingScreen({
  initialProfile,
  onBackToWelcome,
  onComplete,
}: OnboardingScreenProps) {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [profile, setProfile] = useState<StudentProfile>(initialProfile);
  const [customInterest, setCustomInterest] = useState("");
  const [customSkill, setCustomSkill] = useState("");
  const [validationError, setValidationError] = useState("");
  const [errorShakeKey, setErrorShakeKey] = useState(0);

  const yearChoices = ACADEMIC_YEARS[profile.educationLevel] || ["Exploring"];

  const hasMinimumAnalysisInput =
    profile.interests.length > 0 ||
    profile.currentSkills.length > 0 ||
    profile.fieldOfStudy.trim().length > 0 ||
    profile.careerGoalsInput.trim().length > 0;

  const triggerError = (message: string) => {
    setValidationError(message);
    setErrorShakeKey((k) => k + 1);
  };

  const toggleItem = (field: "interests" | "currentSkills", value: string) => {
    setValidationError("");
    setProfile((prev) => {
      const current = prev[field];
      const exists = current.includes(value);
      return {
        ...prev,
        [field]: exists ? current.filter((item) => item !== value) : [...current, value],
      };
    });
  };

  const addCustomItem = (
    field: "interests" | "currentSkills",
    raw: string,
    clearFn: (v: string) => void
  ) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setValidationError("");
    setProfile((prev) => {
      if (prev[field].includes(trimmed)) return prev;
      return { ...prev, [field]: [...prev[field], trimmed] };
    });
    clearFn("");
  };

  const goToStep = (nextStep: number) => {
    setDirection(nextStep > step ? 1 : -1);
    setValidationError("");
    setStep(nextStep);
  };

  const submitProfile = () => {
    if (!hasMinimumAnalysisInput) {
      triggerError(
        "Please select at least 1 interest or skill (or enter your field of study or career goal) so RIGHT PATH AI can run an accurate analysis."
      );
      return;
    }

    onComplete({
      ...profile,
      displayName: profile.displayName.trim() || "Student",
      fieldOfStudy: profile.fieldOfStudy.trim() || "General Studies",
    });
  };

  const handleNext = () => {
    setValidationError("");

    if (
      step === 3 &&
      profile.interests.length === 0 &&
      profile.currentSkills.length === 0 &&
      profile.fieldOfStudy.trim().length === 0
    ) {
      triggerError(
        "Please select at least 1 interest or skill for analysis before continuing."
      );
      return;
    }

    if (step < TOTAL_STEPS) {
      goToStep(step + 1);
    } else {
      submitProfile();
    }
  };

  const handleSkipStep = () => {
    setValidationError("");

    if (step === 3 && !hasMinimumAnalysisInput) {
      triggerError(
        "Please select at least 1 interest or skill so we have enough context for your career analysis."
      );
      return;
    }

    if (step < TOTAL_STEPS) {
      goToStep(step + 1);
    } else {
      submitProfile();
    }
  };

  const handleBack = () => {
    setValidationError("");
    if (step > 1) {
      goToStep(step - 1);
    } else {
      onBackToWelcome();
    }
  };

  const progressPercent = Math.round((step / TOTAL_STEPS) * 100);

  return (
    <div className="min-h-screen bg-[#101C2C] text-white flex flex-col">
      {/* Top Progress Bar */}
      <header className="sticky top-0 z-20 bg-[#101C2C]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-3xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleBack}
            className="min-h-[44px] min-w-[44px] -ml-2 px-2 flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </motion.button>

          <div className="flex-1 max-w-xs">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5 tabular-nums">
              <span>Step {step} of {TOTAL_STEPS}</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#1D3345] overflow-hidden">
              <motion.div
                className="h-full bg-[#36B5A2]"
                initial={false}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleSkipStep}
            className="min-h-[44px] px-3 text-sm text-slate-400 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Skip
          </motion.button>
        </div>
      </header>

      {/* Main Step Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-5 py-8 md:py-12 overflow-x-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {step === 1 && (
              <div className="space-y-8">
                <div className="space-y-2">
                  <p className="text-sm text-[#36B5A2] font-medium">Step 1 · Introduction</p>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    What should we call you?
                  </h1>
                  <p className="text-slate-400 text-sm sm:text-base">
                    Optional—we only use your first name or nickname to personalize your workspace.
                    No account or personal contact details needed.
                  </p>
                </div>

                <div className="bg-[#1D3345] border border-white/10 rounded-2xl p-6 space-y-4">
                  <label htmlFor="displayName" className="block text-sm font-medium text-slate-200">
                    Name or preferred display name
                  </label>
                  <input
                    id="displayName"
                    type="text"
                    value={profile.displayName}
                    onChange={(e) => {
                      setValidationError("");
                      setProfile({ ...profile, displayName: e.target.value });
                    }}
                    placeholder="e.g. Alex, Maya, Sam"
                    maxLength={50}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#101C2C] border border-white/15 text-white placeholder:text-slate-500 focus:outline-none focus:border-[#36B5A2] transition-colors"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-8">
                <div className="space-y-2">
                  <p className="text-sm text-[#36B5A2] font-medium">Step 2 · Education</p>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    Where are you in your studies?
                  </h1>
                  <p className="text-slate-400 text-sm sm:text-base">
                    This helps us calibrate career entry points and realistic first steps.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="space-y-3">
                    <span className="block text-sm font-medium text-slate-200">
                      Education level
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {EDUCATION_LEVELS.map((level) => {
                        const selected = profile.educationLevel === level;
                        return (
                          <motion.button
                            key={level}
                            whileTap={{ scale: 0.98 }}
                            whileHover={{ y: -1 }}
                            transition={{ duration: 0.12 }}
                            type="button"
                            onClick={() => {
                              setValidationError("");
                              setProfile({
                                ...profile,
                                educationLevel: level,
                                academicYear: (ACADEMIC_YEARS[level] || ["Exploring"])[0],
                              });
                            }}
                            className={`min-h-[48px] px-4 py-3 rounded-xl border text-left flex items-center justify-between transition-colors cursor-pointer ${
                              selected
                                ? "bg-[#36B5A2]/15 border-[#36B5A2] text-white"
                                : "bg-[#1D3345] border-white/10 text-slate-300 hover:border-white/25"
                            }`}
                          >
                            <span className="text-sm font-medium">{level}</span>
                            {selected && <Check className="w-4 h-4 text-[#36B5A2] shrink-0" />}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="block text-sm font-medium text-slate-200">
                      Current year or stage
                    </span>
                    <div className="flex flex-wrap gap-2.5">
                      {yearChoices.map((yr) => {
                        const selected = profile.academicYear === yr;
                        return (
                          <motion.button
                            key={yr}
                            whileTap={{ scale: 0.96 }}
                            transition={{ duration: 0.1 }}
                            type="button"
                            onClick={() => {
                              setValidationError("");
                              setProfile({ ...profile, academicYear: yr });
                            }}
                            className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                              selected
                                ? "bg-[#36B5A2] border-[#36B5A2] text-[#101C2C]"
                                : "bg-[#1D3345] border-white/10 text-slate-300 hover:border-white/25"
                            }`}
                          >
                            {yr}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-[#1D3345] border border-white/10 rounded-2xl p-6 space-y-3">
                    <label
                      htmlFor="fieldOfStudy"
                      className="block text-sm font-medium text-slate-200"
                    >
                      Course, major, or main subject (optional)
                    </label>
                    <input
                      id="fieldOfStudy"
                      type="text"
                      value={profile.fieldOfStudy}
                      onChange={(e) => {
                        setValidationError("");
                        setProfile({ ...profile, fieldOfStudy: e.target.value });
                      }}
                      placeholder="e.g. Computer Science, Commerce, Biology, Undecided"
                      maxLength={90}
                      className="w-full min-h-[48px] px-4 rounded-xl bg-[#101C2C] border border-white/15 text-white placeholder:text-slate-500 focus:outline-none focus:border-[#36B5A2] transition-colors"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-8">
                <div className="space-y-2">
                  <p className="text-sm text-[#36B5A2] font-medium">
                    Step 3 · Interests & Skills (Select at least 1 option)
                  </p>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    What excites you, and what do you already know?
                  </h1>
                  <p className="text-slate-400 text-sm sm:text-base">
                    Pick at least one interest or skill—or add your own—so RIGHT PATH AI can match
                    accurate career directions.
                  </p>
                </div>

                <div className="space-y-6">
                  {/* Interests */}
                  <div className="space-y-3">
                    <span className="block text-sm font-medium text-slate-200">
                      Areas of interest
                    </span>
                    <div className="flex flex-wrap gap-2.5">
                      {INTEREST_OPTIONS.map((item) => {
                        const selected = profile.interests.includes(item);
                        return (
                          <motion.button
                            key={item}
                            whileTap={{ scale: 0.96 }}
                            transition={{ duration: 0.1 }}
                            type="button"
                            onClick={() => toggleItem("interests", item)}
                            className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                              selected
                                ? "bg-[#9B8AFB]/20 border-[#9B8AFB] text-white"
                                : "bg-[#1D3345] border-white/10 text-slate-300 hover:border-white/25"
                            }`}
                          >
                            {item}
                          </motion.button>
                        );
                      })}
                      {profile.interests
                        .filter((i) => !INTEREST_OPTIONS.includes(i))
                        .map((custom) => (
                          <motion.button
                            key={custom}
                            whileTap={{ scale: 0.96 }}
                            type="button"
                            onClick={() => toggleItem("interests", custom)}
                            className="min-h-[44px] px-4 py-2 rounded-xl border bg-[#9B8AFB]/20 border-[#9B8AFB] text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>{custom}</span>
                            <X className="w-3.5 h-3.5" />
                          </motion.button>
                        ))}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={customInterest}
                        onChange={(e) => setCustomInterest(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addCustomItem("interests", customInterest, setCustomInterest);
                          }
                        }}
                        placeholder="Add another interest..."
                        className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#1D3345] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#9B8AFB]"
                      />
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={() => addCustomItem("interests", customInterest, setCustomInterest)}
                        className="min-h-[44px] px-4 rounded-xl bg-[#1D3345] border border-white/15 hover:border-white/30 text-sm text-white inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add</span>
                      </motion.button>
                    </div>
                  </div>

                  {/* Current Skills */}
                  <div className="space-y-3">
                    <span className="block text-sm font-medium text-slate-200">
                      Current skills & experience
                    </span>
                    <div className="flex flex-wrap gap-2.5">
                      {SKILL_OPTIONS.map((skill) => {
                        const selected = profile.currentSkills.includes(skill);
                        return (
                          <motion.button
                            key={skill}
                            whileTap={{ scale: 0.96 }}
                            transition={{ duration: 0.1 }}
                            type="button"
                            onClick={() => toggleItem("currentSkills", skill)}
                            className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                              selected
                                ? "bg-[#36B5A2]/20 border-[#36B5A2] text-white"
                                : "bg-[#1D3345] border-white/10 text-slate-300 hover:border-white/25"
                            }`}
                          >
                            {skill}
                          </motion.button>
                        );
                      })}
                      {profile.currentSkills
                        .filter((s) => !SKILL_OPTIONS.includes(s))
                        .map((custom) => (
                          <motion.button
                            key={custom}
                            whileTap={{ scale: 0.96 }}
                            type="button"
                            onClick={() => toggleItem("currentSkills", custom)}
                            className="min-h-[44px] px-4 py-2 rounded-xl border bg-[#36B5A2]/20 border-[#36B5A2] text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>{custom}</span>
                            <X className="w-3.5 h-3.5" />
                          </motion.button>
                        ))}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={customSkill}
                        onChange={(e) => setCustomSkill(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addCustomItem("currentSkills", customSkill, setCustomSkill);
                          }
                        }}
                        placeholder="Add another skill (e.g. Excel, Java, Video Editing)..."
                        className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#1D3345] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#36B5A2]"
                      />
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={() => addCustomItem("currentSkills", customSkill, setCustomSkill)}
                        className="min-h-[44px] px-4 rounded-xl bg-[#1D3345] border border-white/15 hover:border-white/30 text-sm text-white inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add</span>
                      </motion.button>
                    </div>
                  </div>

                  {/* Experience Level */}
                  <div className="space-y-3">
                    <span className="block text-sm font-medium text-slate-200">
                      Overall comfort level
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {EXPERIENCE_LEVELS.map((lvl) => {
                        const selected = profile.experienceLevel === lvl;
                        return (
                          <motion.button
                            key={lvl}
                            whileTap={{ scale: 0.96 }}
                            transition={{ duration: 0.1 }}
                            type="button"
                            onClick={() => setProfile({ ...profile, experienceLevel: lvl })}
                            className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                              selected
                                ? "bg-[#36B5A2] border-[#36B5A2] text-[#101C2C]"
                                : "bg-[#1D3345] border-white/10 text-slate-300 hover:border-white/25"
                            }`}
                          >
                            {lvl}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-8">
                <div className="space-y-2">
                  <p className="text-sm text-[#36B5A2] font-medium">Step 4 · Goals & Schedule</p>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    How much time can you invest each day?
                  </h1>
                  <p className="text-slate-400 text-sm sm:text-base">
                    Your 30-day roadmap will be tailored strictly to your real daily availability.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="space-y-3">
                    <span className="block text-sm font-medium text-slate-200">
                      Available learning time per day
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {DAILY_TIME_OPTIONS.map((opt) => {
                        const selected = profile.dailyTime === opt.value;
                        return (
                          <motion.button
                            key={opt.value}
                            whileTap={{ scale: 0.97 }}
                            whileHover={{ y: -1 }}
                            transition={{ duration: 0.12 }}
                            type="button"
                            onClick={() => setProfile({ ...profile, dailyTime: opt.value })}
                            className={`min-h-[68px] p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                              selected
                                ? "bg-[#36B5A2]/15 border-[#36B5A2] text-white"
                                : "bg-[#1D3345] border-white/10 text-slate-300 hover:border-white/25"
                            }`}
                          >
                            <div className="font-display font-bold text-base text-white">
                              {opt.value}
                            </div>
                            <div className="text-xs text-slate-400 mt-0.5">{opt.hint}</div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="block text-sm font-medium text-slate-200">
                      Preferred learning style
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {LEARNING_STYLE_OPTIONS.map((opt) => {
                        const selected = profile.learningStyle === opt.value;
                        return (
                          <motion.button
                            key={opt.value}
                            whileTap={{ scale: 0.98 }}
                            whileHover={{ y: -1 }}
                            transition={{ duration: 0.12 }}
                            type="button"
                            onClick={() => setProfile({ ...profile, learningStyle: opt.value })}
                            className={`min-h-[64px] p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                              selected
                                ? "bg-[#9B8AFB]/15 border-[#9B8AFB] text-white"
                                : "bg-[#1D3345] border-white/10 text-slate-300 hover:border-white/25"
                            }`}
                          >
                            <div className="font-medium text-sm text-white">{opt.value}</div>
                            <div className="text-xs text-slate-400 mt-0.5">{opt.hint}</div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-[#1D3345] border border-white/10 rounded-2xl p-6 space-y-3">
                    <label
                      htmlFor="careerGoalsInput"
                      className="block text-sm font-medium text-slate-200"
                    >
                      Any career ideas or goals in mind? (optional)
                    </label>
                    <textarea
                      id="careerGoalsInput"
                      rows={3}
                      value={profile.careerGoalsInput}
                      onChange={(e) => {
                        setValidationError("");
                        setProfile({ ...profile, careerGoalsInput: e.target.value });
                      }}
                      placeholder="e.g. I want to build mobile apps, work in data analytics, or explore product design before graduating."
                      maxLength={280}
                      className="w-full p-3.5 rounded-xl bg-[#101C2C] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#36B5A2] resize-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Professional Validation Feedback */}
        <AnimatePresence>
          {validationError && (
            <motion.div
              key={errorShakeKey}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: [0, -6, 6, -4, 4, 0] }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              role="alert"
              className="mt-6 p-4 rounded-xl bg-amber-500/10 border border-amber-400/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-200"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{validationError}</span>
              </div>
              {step === 4 && (
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="min-h-[38px] px-3.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 text-xs font-semibold text-amber-100 whitespace-nowrap cursor-pointer self-start sm:self-auto"
                >
                  Select Interests & Skills
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Footer */}
        <div className="mt-10 pt-6 border-t border-white/10 flex items-center justify-between gap-4">
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleBack}
            className="min-h-[48px] px-5 rounded-xl border border-white/15 text-sm font-medium text-slate-300 hover:text-white hover:border-white/30 transition-colors cursor-pointer"
          >
            {step === 1 ? "Back to Welcome" : "Previous"}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.01 }}
            transition={{ duration: 0.12 }}
            type="button"
            onClick={handleNext}
            className="min-h-[48px] px-6 rounded-xl bg-[#36B5A2] hover:bg-[#2ea391] text-[#101C2C] font-display font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>{step === TOTAL_STEPS ? "Discover Career Paths" : "Continue"}</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      </main>
    </div>
  );
}
