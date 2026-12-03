import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Circle,
  Compass,
  Map,
} from "lucide-react";
import type {
  CareerPathRecommendation,
  CareerRoadmap,
  DailyTask,
  StudentProfile,
} from "../types/career";
import { OpportunitiesSection } from "./OpportunitiesSection";

interface DashboardViewProps {
  profile: StudentProfile;
  career: CareerPathRecommendation;
  roadmap: CareerRoadmap;
  currentWeekNumber: number;
  todaysTasks: DailyTask[];
  completedTaskIds: string[];
  totalTasks: number;
  completedCount: number;
  overallProgress: number;
  onToggleTask: (taskId: string) => void;
  onContinueLearning: () => void;
  onOpenMentor: () => void;
  onOpenRoadmap: () => void;
  onExploreCareers: () => void;
}

export function DashboardView({
  profile,
  career,
  roadmap,
  currentWeekNumber,
  todaysTasks,
  completedTaskIds,
  totalTasks,
  completedCount,
  overallProgress,
  onToggleTask,
  onContinueLearning,
  onOpenMentor,
  onOpenRoadmap,
  onExploreCareers,
}: DashboardViewProps) {
  const completedSet = new Set(completedTaskIds);
  const currentWeekObj =
    roadmap.weeks.find((w) => w.weekNumber === currentWeekNumber) || roadmap.weeks[0];

  return (
    <div className="space-y-8">
      {/* Welcome & Primary CTA */}
      <section className="rounded-2xl bg-[#1D3345] border border-white/10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span className="text-[#36B5A2] font-medium">
              Week {currentWeekNumber} of 4
            </span>
            <span aria-hidden="true">·</span>
            <span>{currentWeekObj?.title || "Active Phase"}</span>
            <span aria-hidden="true">·</span>
            <span>{profile.dailyTime} daily goal</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Welcome back, {profile.displayName || "Student"}
          </h1>
          <p className="text-sm sm:text-base text-slate-300">
            Your active path is <span className="text-white font-semibold">{career.title}</span>.{" "}
            {todaysTasks.length > 0
              ? `You have ${todaysTasks.length} focused task${
                  todaysTasks.length > 1 ? "s" : ""
                } queued for today.`
              : "You have completed every task in your current 30-day roadmap."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onContinueLearning}
            className="min-h-[48px] px-6 py-3 rounded-xl bg-[#36B5A2] hover:bg-[#2ea391] text-[#101C2C] font-display font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Continue Learning</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Core Progress & Clarity Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#1D3345] border border-white/10 p-5 space-y-2">
          <div className="text-xs text-slate-400">Selected Career Goal</div>
          <div className="font-display font-bold text-lg text-white leading-snug">
            {career.title}
          </div>
          <button
            type="button"
            onClick={onExploreCareers}
            className="min-h-[36px] inline-flex items-center gap-1.5 text-xs font-medium text-[#36B5A2] hover:underline cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Explore or switch paths</span>
          </button>
        </div>

        <div className="rounded-2xl bg-[#1D3345] border border-white/10 p-5 space-y-2.5">
          <div className="text-xs text-slate-400">Overall Roadmap Progress</div>
          <div className="flex items-baseline justify-between">
            <span className="font-display font-bold text-2xl text-white tabular-nums">
              {overallProgress}%
            </span>
            <span className="text-xs text-slate-300 font-mono tabular-nums">
              {completedCount} / {totalTasks} tasks
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#101C2C] overflow-hidden">
            <div
              className="h-full bg-[#36B5A2] transition-all duration-200"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-[#1D3345] border border-white/10 p-5 space-y-2">
          <div className="text-xs text-slate-400">AI Career Mentor</div>
          <div className="font-display font-bold text-lg text-white leading-snug">
            Ask anything about your path
          </div>
          <button
            type="button"
            onClick={onOpenMentor}
            className="min-h-[36px] inline-flex items-center gap-1.5 text-xs font-medium text-[#9B8AFB] hover:underline cursor-pointer"
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Open AI Career Mentor</span>
          </button>
        </div>
      </section>

      {/* Today's Learning Tasks + Skills Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 rounded-2xl bg-[#1D3345] border border-white/10 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-lg text-white">
                Today&apos;s Learning Tasks
              </h2>
              <p className="text-xs text-slate-400">
                Check off tasks as you finish them
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenRoadmap}
              className="min-h-[40px] px-3 rounded-xl bg-[#101C2C] border border-white/10 hover:border-white/25 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Map className="w-3.5 h-3.5 text-[#36B5A2]" />
              <span>Full Roadmap</span>
            </button>
          </div>

          {todaysTasks.length === 0 ? (
            <div className="p-5 rounded-xl bg-[#101C2C] border border-white/10 text-sm text-slate-300 space-y-2">
              <p className="font-medium text-white">All 30-day roadmap tasks completed.</p>
              <p className="text-xs text-slate-400">
                Head to Roadmap to adjust or generate your next 30-day level, or ask your AI Mentor
                for next-step guidance.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {todaysTasks.map((task) => {
                const done = completedSet.has(task.id);
                return (
                  <div key={task.id} className="py-3.5 flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={
                        done ? `Mark ${task.title} incomplete` : `Mark ${task.title} complete`
                      }
                      className="min-h-[44px] min-w-[44px] -ml-2 -mt-1.5 flex items-center justify-center text-slate-300 hover:text-[#36B5A2] cursor-pointer shrink-0"
                    >
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-[#36B5A2]" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-500" />
                      )}
                    </button>

                    <div className="min-w-0 space-y-1">
                      <div className="text-xs text-slate-400 tabular-nums">
                        Day {task.dayNumber} · {task.estimatedMinutes} min · {task.skillFocus}
                      </div>
                      <p
                        className={`text-sm font-semibold ${
                          done ? "line-through text-slate-400" : "text-white"
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {task.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Skills & Gap Clarity */}
        <section className="lg:col-span-5 rounded-2xl bg-[#1D3345] border border-white/10 p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-lg text-white">
              Your Skill Map
            </h2>
            <p className="text-xs text-slate-400">
              Where you are now vs. what you are building
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[#36B5A2]">Skills You Have</h3>
            <p className="text-sm text-slate-200 leading-relaxed">
              {profile.currentSkills.length > 0
                ? profile.currentSkills.join(" · ")
                : "Starting fresh from fundamentals"}
            </p>
          </div>

          <div className="pt-3 border-t border-white/10 space-y-2">
            <h3 className="text-xs font-semibold text-[#9B8AFB]">
              Priority Skills to Build
            </h3>
            <p className="text-sm text-slate-200 leading-relaxed">
              {career.skillGaps.length > 0
                ? career.skillGaps.join(" · ")
                : career.requiredSkills.slice(0, 4).join(" · ")}
            </p>
          </div>

          <div className="pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onOpenMentor}
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#9B8AFB]/15 border border-[#9B8AFB]/40 hover:border-[#9B8AFB] text-xs font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Bot className="w-4 h-4 text-[#9B8AFB]" />
              <span>Ask AI Mentor How to Learn Faster</span>
            </button>
          </div>
        </section>
      </div>

      {/* Relevant Opportunities */}
      <div className="pt-4 border-t border-white/10">
        <OpportunitiesSection career={career} compact />
      </div>
    </div>
  );
}
