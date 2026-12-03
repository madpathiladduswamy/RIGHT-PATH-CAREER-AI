import { useState } from "react";
import { CheckCircle2, Circle, Clock, Target } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { CareerRoadmap, DailyTask } from "../types/career";

interface PlannerViewProps {
  roadmap: CareerRoadmap;
  completedTaskIds: string[];
  taskCompletionDates: Record<string, string>;
  todaysTasks: DailyTask[];
  completedTodayCount: number;
  onToggleTask: (taskId: string) => void;
  onAskMentorAboutTask: (task: DailyTask) => void;
}

type FilterMode = "today" | "all" | "completed";

export function PlannerView({
  roadmap,
  completedTaskIds,
  taskCompletionDates,
  todaysTasks,
  completedTodayCount,
  onToggleTask,
  onAskMentorAboutTask,
}: PlannerViewProps) {
  const [filter, setFilter] = useState<FilterMode>("today");

  const completedSet = new Set(completedTaskIds);
  const allTasks = roadmap.weeks
    .flatMap((w) => w.tasks)
    .sort((a, b) => a.dayNumber - b.dayNumber);

  const completedTasks = allTasks.filter((t) => completedSet.has(t.id));
  const totalTasks = allTasks.length;
  const overallPercent =
    totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;

  // For "Today's Queue", show today's active queue + any tasks completed today so the user sees instant feedback when checking off
  const todayStr = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;
  })();

  const completedTodayList = completedTasks.filter(
    (t) => taskCompletionDates[t.id] === todayStr
  );

  const todayDisplayMap = new Map<string, DailyTask>();
  for (const t of completedTodayList) todayDisplayMap.set(t.id, t);
  for (const t of todaysTasks) todayDisplayMap.set(t.id, t);
  const todayDisplayTasks = Array.from(todayDisplayMap.values()).sort(
    (a, b) => a.dayNumber - b.dayNumber
  );

  const dailyGoalTarget = Math.max(todayDisplayTasks.length, 1);
  const dailyPercent = Math.min(
    100,
    Math.round((completedTodayCount / dailyGoalTarget) * 100)
  );

  const displayedTasks =
    filter === "today"
      ? todayDisplayTasks
      : filter === "completed"
      ? [...completedTasks].reverse()
      : allTasks;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2 pb-6 border-b border-white/10">
        <p className="text-xs font-medium text-[#36B5A2]">
          Daily Action Planner · {roadmap.careerTitle}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          What should you do today?
        </h1>
        <p className="text-sm text-slate-300">
          Work through tasks in order. Your progress saves automatically across refreshes.
        </p>
      </div>

      {/* Daily & Weekly Progress Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#1D3345] border border-white/10 p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="font-medium text-white">Today&apos;s Completion</span>
            <span className="font-mono tabular-nums text-[#36B5A2]">
              {completedTodayCount} / {dailyGoalTarget} tasks ({dailyPercent}%)
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#101C2C] overflow-hidden">
            <div
              className="h-full bg-[#36B5A2] transition-all duration-200"
              style={{ width: `${dailyPercent}%` }}
            />
          </div>
          <p className="text-xs text-slate-400">
            Designed around your {roadmap.dailyTimeBudget} daily study schedule.
          </p>
        </div>

        <div className="rounded-2xl bg-[#1D3345] border border-white/10 p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="font-medium text-white">Overall 30-Day Progress</span>
            <span className="font-mono tabular-nums text-[#9B8AFB]">
              {completedTasks.length} / {totalTasks} tasks ({overallPercent}%)
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2 pt-0.5">
            {roadmap.weeks.map((week) => {
              const done = week.tasks.filter((t) => completedSet.has(t.id)).length;
              const pct = week.tasks.length > 0 ? Math.round((done / week.tasks.length) * 100) : 0;
              return (
                <div key={week.weekNumber} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
                    <span>W{week.weekNumber}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#101C2C] overflow-hidden">
                    <div
                      className="h-full bg-[#9B8AFB] transition-all duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Segmented Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Task filter"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#1D3345] border border-white/10"
        >
          {(
            [
              { id: "today", label: "Today's Queue" },
              { id: "all", label: `All Tasks (${totalTasks})` },
              { id: "completed", label: `Completed (${completedTasks.length})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-[#36B5A2] text-[#101C2C] font-semibold"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Task List */}
      <AnimatePresence mode="wait">
        <motion.div
          key={filter}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          {displayedTasks.length === 0 ? (
            <div className="rounded-2xl bg-[#1D3345] border border-white/10 p-8 text-center space-y-3">
              <Target className="w-8 h-8 text-[#36B5A2] mx-auto" />
              <div className="space-y-1 max-w-md mx-auto">
                <h2 className="font-display font-semibold text-base text-white">
                  {filter === "completed"
                    ? "No completed tasks yet"
                    : "All roadmap tasks are complete"}
                </h2>
                <p className="text-sm text-slate-400">
                  {filter === "completed"
                    ? "Check off your first task from Today's Queue to start building momentum."
                    : "You have finished every task in your 30-day plan. Review completed work or ask your AI Mentor for next steps."}
                </p>
              </div>
              {filter === "completed" && (
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => setFilter("today")}
                  className="min-h-[44px] px-4 rounded-xl bg-[#36B5A2] text-[#101C2C] font-semibold text-xs cursor-pointer"
                >
                  Go to Today&apos;s Queue
                </motion.button>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#1D3345] border border-white/10 divide-y divide-white/10">
              {displayedTasks.map((task) => {
                const done = completedSet.has(task.id);
                const completedOn = taskCompletionDates[task.id];

                return (
                  <div
                    key={task.id}
                    className="p-4 sm:p-5 flex items-start gap-3.5 transition-colors"
                  >
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={
                        done
                          ? `Mark Day ${task.dayNumber} task incomplete`
                          : `Mark Day ${task.dayNumber} task complete`
                      }
                      className="min-h-[44px] min-w-[44px] -ml-1.5 -mt-1 flex items-center justify-center text-slate-300 hover:text-[#36B5A2] transition-colors cursor-pointer shrink-0"
                    >
                      {done ? (
                        <CheckCircle2 className="w-6 h-6 text-[#36B5A2]" />
                      ) : (
                        <Circle className="w-6 h-6 text-slate-500" />
                      )}
                    </motion.button>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono font-medium text-[#36B5A2] tabular-nums">
                      Week {task.weekNumber} · Day {task.dayNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3" />
                      {task.estimatedMinutes} min
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{task.skillFocus}</span>
                    {done && completedOn && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#36B5A2]">Done {completedOn}</span>
                      </>
                    )}
                  </div>

                  <h3
                    className={`font-display font-semibold text-base ${
                      done ? "line-through text-slate-400" : "text-white"
                    }`}
                  >
                    {task.title}
                  </h3>

                  <p className="text-sm text-slate-300 leading-relaxed">{task.description}</p>

                  <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-400">
                      Deliverable: {task.deliverable}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAskMentorAboutTask(task)}
                      className="text-xs font-medium text-[#9B8AFB] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Ask AI Mentor about this task
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
