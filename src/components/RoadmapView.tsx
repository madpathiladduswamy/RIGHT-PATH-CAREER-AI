import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ExternalLink,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type {
  CareerPathRecommendation,
  CareerRoadmap,
  StudentProfile,
} from "../types/career";
import { generateRoadmap } from "../services/api";

interface RoadmapViewProps {
  profile: StudentProfile;
  career: CareerPathRecommendation;
  roadmap: CareerRoadmap;
  completedTaskIds: string[];
  currentWeekNumber: number;
  onToggleTask: (taskId: string) => void;
  onReplaceRoadmap: (roadmap: CareerRoadmap) => void;
  onOpenPlanner: () => void;
  onExploreCareers: () => void;
}

export function RoadmapView({
  profile,
  career,
  roadmap,
  completedTaskIds,
  currentWeekNumber,
  onToggleTask,
  onReplaceRoadmap,
  onOpenPlanner,
  onExploreCareers,
}: RoadmapViewProps) {
  const [expandedWeek, setExpandedWeek] = useState<number>(currentWeekNumber);
  const [showAdjustPanel, setShowAdjustPanel] = useState(false);
  const [adjustmentNotes, setAdjustmentNotes] = useState("");
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const completedSet = new Set(completedTaskIds);
  const totalTasks = roadmap.weeks.reduce((acc, w) => acc + w.tasks.length, 0);
  const completedCount = roadmap.weeks.reduce(
    (acc, w) => acc + w.tasks.filter((t) => completedSet.has(t.id)).length,
    0
  );
  const overallPercent = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const handleRegenerate = async (notes?: string) => {
    setRegenerating(true);
    setError(null);
    try {
      const nextRoadmap = await generateRoadmap(profile, career, notes);
      onReplaceRoadmap(nextRoadmap);
      setShowAdjustPanel(false);
      setAdjustmentNotes("");
      setExpandedWeek(1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update your roadmap right now. Please try again."
      );
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Summary */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-white/10">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="text-[#36B5A2] font-medium">30-Day Personalized Roadmap</span>
            <span aria-hidden="true">·</span>
            <span>{roadmap.dailyTimeBudget} daily budget</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {completedCount} of {totalTasks} tasks complete ({overallPercent}%)
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {roadmap.careerTitle}
          </h1>
          <p className="text-sm text-slate-300">
            Four structured weekly phases built around your {profile.experienceLevel.toLowerCase()}{" "}
            starting point and {profile.learningStyle.toLowerCase()} preference.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onExploreCareers}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1D3345] border border-white/10 hover:border-white/25 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            Switch Career Goal
          </button>
          <button
            type="button"
            onClick={() => setShowAdjustPanel((v) => !v)}
            disabled={regenerating}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1D3345] border border-white/10 hover:border-[#9B8AFB]/60 text-xs font-medium text-white inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#9B8AFB]" />
            <span>Adjust Plan</span>
          </button>
          <button
            type="button"
            onClick={() => handleRegenerate()}
            disabled={regenerating}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#36B5A2] hover:bg-[#2ea391] text-[#101C2C] text-xs font-display font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            {regenerating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>{regenerating ? "Updating..." : "Regenerate"}</span>
          </button>
        </div>
      </div>

      {/* Adjust Plan Panel */}
      <AnimatePresence>
        {showAdjustPanel && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl bg-[#1D3345] border border-[#9B8AFB]/40 p-5 sm:p-6 space-y-4"
          >
            <div className="space-y-1">
              <h2 className="font-display font-semibold text-base text-white">
                Customize your 30-day plan
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Tell RIGHT PATH AI what you would like to change (for example: &ldquo;Focus more on
                portfolio projects&rdquo;, &ldquo;Start slower in Week 1&rdquo;, or &ldquo;Include
                SQL interview practice&rdquo;).
              </p>
            </div>
            <textarea
              rows={3}
              value={adjustmentNotes}
              onChange={(e) => setAdjustmentNotes(e.target.value)}
              placeholder="Describe how you want to adjust this roadmap..."
              maxLength={350}
              className="w-full p-3.5 rounded-xl bg-[#101C2C] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#9B8AFB] resize-none"
            />
            <div className="flex flex-wrap items-center justify-end gap-3">
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setShowAdjustPanel(false)}
                className="min-h-[44px] px-4 rounded-xl border border-white/10 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                disabled={regenerating || !adjustmentNotes.trim()}
                onClick={() => handleRegenerate(adjustmentNotes)}
                className="min-h-[44px] px-5 rounded-xl bg-[#9B8AFB] hover:bg-[#8975fa] text-[#101C2C] font-display font-bold text-xs inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {regenerating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Apply Adjustment & Rebuild</span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-400/30 flex items-start gap-3 text-sm text-rose-200">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {/* 4-Week Timeline */}
      <div className="space-y-4">
        {roadmap.weeks.map((week) => {
          const weekDoneCount = week.tasks.filter((t) => completedSet.has(t.id)).length;
          const weekTotal = week.tasks.length;
          const weekPercent = weekTotal > 0 ? Math.round((weekDoneCount / weekTotal) * 100) : 0;
          const isExpanded = expandedWeek === week.weekNumber;
          const isCurrent = week.weekNumber === currentWeekNumber;

          return (
            <section
              key={week.weekNumber}
              className={`rounded-2xl bg-[#1D3345] border transition-colors ${
                isCurrent ? "border-[#36B5A2]/60" : "border-white/10"
              }`}
            >
              {/* Phase Accordion Header */}
              <button
                type="button"
                onClick={() =>
                  setExpandedWeek(isExpanded ? -1 : week.weekNumber)
                }
                aria-expanded={isExpanded}
                className="w-full p-5 sm:p-6 text-left flex items-start justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono font-medium text-[#36B5A2]">
                      Week {week.weekNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {weekDoneCount}/{weekTotal} tasks ({weekPercent}%)
                    </span>
                    {isCurrent && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#9B8AFB] font-medium">Current focus</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                    {week.title}
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">{week.summary}</p>
                </div>

                <div className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 shrink-0">
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5" />
                  ) : (
                    <ChevronDown className="w-5 h-5" />
                  )}
                </div>
              </button>

              {/* Progress Hairline */}
              <div className="px-5 sm:px-6 pb-2">
                <div className="h-1.5 w-full rounded-full bg-[#101C2C] overflow-hidden">
                  <div
                    className="h-full bg-[#36B5A2] transition-all duration-200"
                    style={{ width: `${weekPercent}%` }}
                  />
                </div>
              </div>

              {/* Expanded Phase Content */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="px-5 sm:px-6 pb-6 pt-4 space-y-6 border-t border-white/10 mt-3"
                  >
                    {/* Objectives, Skills, Outcomes Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <h3 className="text-xs font-semibold text-[#36B5A2] tracking-wide">
                          Learning Objectives
                        </h3>
                      <ul className="space-y-1.5 text-sm text-slate-300">
                        {week.learningObjectives.map((obj, idx) => (
                          <li key={idx} className="leading-relaxed">
                            • {obj}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold text-[#9B8AFB] tracking-wide">
                        Skills to Develop
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        {week.skillsToDevelop.join(" · ")}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold text-slate-200 tracking-wide">
                        Expected Outcomes
                      </h3>
                      <ul className="space-y-1.5 text-sm text-slate-300">
                        {week.expectedOutcomes.map((out, idx) => (
                          <li key={idx} className="leading-relaxed">
                            • {out}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Daily Tasks for This Week */}
                  <div className="pt-4 border-t border-white/10 space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="text-sm font-display font-semibold text-white">
                        Daily Action Tasks
                      </h3>
                      <button
                        type="button"
                        onClick={onOpenPlanner}
                        className="text-xs font-medium text-[#36B5A2] hover:underline cursor-pointer"
                      >
                        Open in Daily Planner
                      </button>
                    </div>

                    <div className="divide-y divide-white/10">
                      {week.tasks.map((task) => {
                        const done = completedSet.has(task.id);
                        return (
                          <div
                            key={task.id}
                            className="py-3.5 flex items-start gap-3.5"
                          >
                            <button
                              type="button"
                              onClick={() => onToggleTask(task.id)}
                              aria-label={
                                done
                                  ? `Mark Day ${task.dayNumber} task incomplete`
                                  : `Mark Day ${task.dayNumber} task complete`
                              }
                              className="min-h-[44px] min-w-[44px] -ml-2 -mt-1.5 flex items-center justify-center text-slate-300 hover:text-[#36B5A2] transition-colors cursor-pointer shrink-0"
                            >
                              {done ? (
                                <CheckCircle2 className="w-5 h-5 text-[#36B5A2]" />
                              ) : (
                                <Circle className="w-5 h-5 text-slate-500" />
                              )}
                            </button>

                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                                <span className="font-mono text-slate-300 tabular-nums">
                                  Day {task.dayNumber}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">{task.estimatedMinutes} min</span>
                                <span aria-hidden="true">·</span>
                                <span>{task.skillFocus}</span>
                              </div>
                              <p
                                className={`text-sm font-medium ${
                                  done ? "line-through text-slate-400" : "text-white"
                                }`}
                              >
                                {task.title}
                              </p>
                              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                                {task.description}
                              </p>
                              <p className="text-xs text-slate-400 pt-0.5">
                                Deliverable: {task.deliverable}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Suggested Resources */}
                  {week.suggestedResources.length > 0 && (
                    <div className="pt-4 border-t border-white/10 space-y-3">
                      <h3 className="text-xs font-semibold text-slate-300 tracking-wide">
                        Suggested Learning Resources (External)
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {week.suggestedResources.map((res, idx) => (
                          <a
                            key={idx}
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-3.5 rounded-xl bg-[#101C2C] border border-white/10 hover:border-[#36B5A2]/60 flex items-center justify-between gap-3 transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-white truncate">
                                {res.title}
                              </div>
                              <div className="text-xs text-slate-400 truncate">
                                {res.provider} · {res.type} · External link
                              </div>
                            </div>
                            <ExternalLink className="w-4 h-4 text-[#36B5A2] shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          );
        })}
      </div>
    </div>
  );
}
