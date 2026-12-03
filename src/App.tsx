import { useState } from "react";
import {
  Bot,
  CalendarCheck,
  Compass,
  Home,
  Map,
  User,
} from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useCareerOS } from "./hooks/useCareerOS";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { OnboardingScreen } from "./components/OnboardingScreen";
import { CareerDiscoveryScreen } from "./components/CareerDiscoveryScreen";
import { DashboardView } from "./components/DashboardView";
import { RoadmapView } from "./components/RoadmapView";
import { PlannerView } from "./components/PlannerView";
import { MentorView } from "./components/MentorView";
import { ProfileView } from "./components/ProfileView";
import type { DailyTask, NavTab, StudentProfile } from "./types/career";

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "roadmap", label: "Roadmap", icon: Map },
  { id: "planner", label: "Planner", icon: CalendarCheck },
  { id: "mentor", label: "AI Mentor", icon: Bot },
  { id: "profile", label: "Profile", icon: User },
];

export default function App() {
  const {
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
  } = useCareerOS();

  const [pendingMentorPrompt, setPendingMentorPrompt] = useState<string | null>(null);

  const handleOnboardingComplete = (completedProfile: StudentProfile) => {
    updateProfile(completedProfile);
    // Clear stale recommendations so AI analyzes the newly submitted profile
    setRecommendations([]);
    setScreen("discovery");
  };

  const handleAskMentorAboutTask = (task: DailyTask) => {
    setPendingMentorPrompt(
      `Help me complete Day ${task.dayNumber}: "${task.title}" (${task.estimatedMinutes} min). How should I approach it step by step?`
    );
    setActiveTab("mentor");
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {state.screen === "welcome" && (
          <motion.div
            key="screen-welcome"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            <WelcomeScreen
              onStart={() => {
                if (state.selectedCareer && state.roadmap) {
                  setScreen("app");
                } else {
                  setScreen("onboarding");
                }
              }}
            />
          </motion.div>
        )}

        {state.screen === "onboarding" && (
          <motion.div
            key="screen-onboarding"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            <OnboardingScreen
              initialProfile={state.profile}
              onBackToWelcome={() => setScreen("welcome")}
              onComplete={handleOnboardingComplete}
            />
          </motion.div>
        )}

        {(state.screen === "discovery" ||
          (state.screen === "app" && (!state.selectedCareer || !state.roadmap))) && (
          <motion.div
            key="screen-discovery"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            <CareerDiscoveryScreen
              profile={state.profile}
              existingRecommendations={state.recommendations}
              selectedCareerId={state.selectedCareer?.id}
              onSaveRecommendations={setRecommendations}
              onSelectCareerAndRoadmap={selectCareerAndRoadmap}
              onBack={() => {
                if (state.selectedCareer && state.roadmap) {
                  setScreen("app");
                } else {
                  setScreen("onboarding");
                }
              }}
              backLabel={state.selectedCareer && state.roadmap ? "Back to App" : "Edit Profile"}
            />
          </motion.div>
        )}

        {state.screen === "app" && state.selectedCareer && state.roadmap && (
          <motion.div
            key="screen-app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="min-h-screen bg-[#101C2C] text-white flex flex-col md:flex-row"
          >
            {/* Desktop Left Navigation Rail (Exact 5 items) */}
            <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#101C2C] border-r border-white/10 z-30">
              <div className="px-6 py-6 flex items-center gap-3 border-b border-white/10">
                <div className="w-8 h-8 rounded-lg bg-[#1D3345] border border-white/10 flex items-center justify-center text-[#36B5A2]">
                  <Compass className="w-4 h-4" />
                </div>
                <span className="font-display font-bold text-base tracking-tight text-white whitespace-nowrap">
                  RIGHT PATH AI
                </span>
              </div>

              <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Primary Navigation">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = state.activeTab === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      whileTap={{ scale: 0.97 }}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full min-h-[46px] px-4 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-[#1D3345] text-[#36B5A2]"
                          : "text-slate-300 hover:text-white hover:bg-[#1D3345]/50"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="whitespace-nowrap">{item.label}</span>
                    </motion.button>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-white/10 text-xs text-slate-400 space-y-1">
                <div className="text-slate-300 font-medium truncate">
                  {state.selectedCareer.title}
                </div>
                <div className="tabular-nums">
                  {derived.overallProgress}% complete · Week {derived.currentWeekNumber}
                </div>
              </div>
            </aside>

            {/* Mobile Top Header (Compact <= 52px) */}
            <header className="md:hidden sticky top-0 z-30 h-13 bg-[#101C2C]/95 backdrop-blur-md border-b border-white/10 px-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Compass className="w-4 h-4 text-[#36B5A2] shrink-0" />
                <span className="font-display font-bold text-sm text-white whitespace-nowrap">
                  RIGHT PATH AI
                </span>
              </div>
              <span className="text-xs text-slate-300 truncate max-w-[55%]">
                {state.selectedCareer.title}
              </span>
            </header>

            {/* Main Content Canvas with fast tab slide transitions */}
            <main className="flex-1 md:pl-64 pb-24 md:pb-12">
              <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={state.activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {state.activeTab === "home" && (
                      <DashboardView
                        profile={state.profile}
                        career={state.selectedCareer}
                        roadmap={state.roadmap}
                        currentWeekNumber={derived.currentWeekNumber}
                        todaysTasks={derived.todaysTasks}
                        completedTaskIds={state.completedTaskIds}
                        totalTasks={derived.totalTasks}
                        completedCount={derived.completedCount}
                        overallProgress={derived.overallProgress}
                        onToggleTask={toggleTask}
                        onContinueLearning={() => setActiveTab("planner")}
                        onOpenMentor={() => setActiveTab("mentor")}
                        onOpenRoadmap={() => setActiveTab("roadmap")}
                        onExploreCareers={() => setScreen("discovery")}
                      />
                    )}

                    {state.activeTab === "roadmap" && (
                      <RoadmapView
                        profile={state.profile}
                        career={state.selectedCareer}
                        roadmap={state.roadmap}
                        completedTaskIds={state.completedTaskIds}
                        currentWeekNumber={derived.currentWeekNumber}
                        onToggleTask={toggleTask}
                        onReplaceRoadmap={replaceRoadmap}
                        onOpenPlanner={() => setActiveTab("planner")}
                        onExploreCareers={() => setScreen("discovery")}
                      />
                    )}

                    {state.activeTab === "planner" && (
                      <PlannerView
                        roadmap={state.roadmap}
                        completedTaskIds={state.completedTaskIds}
                        taskCompletionDates={state.taskCompletionDates}
                        todaysTasks={derived.todaysTasks}
                        completedTodayCount={derived.completedTodayTasks.length}
                        onToggleTask={toggleTask}
                        onAskMentorAboutTask={handleAskMentorAboutTask}
                      />
                    )}

                    {state.activeTab === "mentor" && (
                      <MentorView
                        profile={state.profile}
                        career={state.selectedCareer}
                        roadmap={state.roadmap}
                        currentWeekNumber={derived.currentWeekNumber}
                        completedCount={derived.completedCount}
                        totalTasks={derived.totalTasks}
                        messages={state.mentorMessages}
                        pendingPrompt={pendingMentorPrompt}
                        onConsumePendingPrompt={() => setPendingMentorPrompt(null)}
                        onAppendMessages={appendMentorMessages}
                        onClearHistory={clearMentorHistory}
                      />
                    )}

                    {state.activeTab === "profile" && (
                      <ProfileView
                        profile={state.profile}
                        career={state.selectedCareer}
                        completedCount={derived.completedCount}
                        totalTasks={derived.totalTasks}
                        overallProgress={derived.overallProgress}
                        onUpdateProfile={updateProfile}
                        onReplaceRoadmap={replaceRoadmap}
                        onExploreCareers={() => setScreen("discovery")}
                        onResetProgressOnly={resetProgressOnly}
                        onResetEverything={resetEverything}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </main>

            {/* Mobile Fixed Bottom Navigation (Strictly 5 items: Home, Roadmap, Planner, AI Mentor, Profile) */}
            <nav
              aria-label="Bottom Navigation"
              className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#101C2C]/95 backdrop-blur-md border-t border-white/10 grid grid-cols-5 items-center"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = state.activeTab === item.id;
                return (
                  <motion.button
                    key={item.id}
                    whileTap={{ scale: 0.92 }}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                      active ? "text-[#36B5A2]" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                      {item.label}
                    </span>
                  </motion.button>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
