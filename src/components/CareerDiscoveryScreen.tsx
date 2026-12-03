import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Compass,
  Info,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { motion } from "motion/react";
import type {
  CareerPathRecommendation,
  CareerRoadmap,
  StudentProfile,
} from "../types/career";
import { discoverCareers, generateRoadmap } from "../services/api";

interface CareerDiscoveryScreenProps {
  profile: StudentProfile;
  existingRecommendations: CareerPathRecommendation[];
  selectedCareerId?: string | null;
  onSaveRecommendations: (recs: CareerPathRecommendation[]) => void;
  onSelectCareerAndRoadmap: (career: CareerPathRecommendation, roadmap: CareerRoadmap) => void;
  onBack: () => void;
  backLabel?: string;
}

export function CareerDiscoveryScreen({
  profile,
  existingRecommendations,
  selectedCareerId,
  onSaveRecommendations,
  onSelectCareerAndRoadmap,
  onBack,
  backLabel = "Edit Profile",
}: CareerDiscoveryScreenProps) {
  const [recommendations, setRecommendations] = useState<CareerPathRecommendation[]>(
    existingRecommendations
  );
  const [loading, setLoading] = useState(existingRecommendations.length === 0);
  const [error, setError] = useState<string | null>(null);
  const [buildingForId, setBuildingForId] = useState<string | null>(null);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const runDiscovery = async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setLoading(true);
    setError(null);
    try {
      const recs = await discoverCareers(profile);
      setRecommendations(recs);
      onSaveRecommendations(recs);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to analyze your profile. Please try again."
      );
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  };

  useEffect(() => {
    if (existingRecommendations.length === 0) {
      void runDiscovery();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChooseCareer = async (career: CareerPathRecommendation) => {
    setBuildingForId(career.id);
    setRoadmapError(null);
    try {
      const roadmap = await generateRoadmap(profile, career);
      onSelectCareerAndRoadmap(career, roadmap);
    } catch (err) {
      setRoadmapError(
        err instanceof Error
          ? err.message
          : "Could not generate your 30-day roadmap right now. Please try again."
      );
    } finally {
      setBuildingForId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#101C2C] text-white">
      <header className="sticky top-0 z-20 bg-[#101C2C]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-5xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            disabled={Boolean(buildingForId)}
            className="min-h-[44px] -ml-2 px-2 inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{backLabel}</span>
          </button>

          <button
            type="button"
            onClick={runDiscovery}
            disabled={loading || Boolean(buildingForId)}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#1D3345] border border-white/10 hover:border-white/25 text-xs font-medium text-slate-200 inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Re-analyze</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-8 md:py-12 space-y-8">
        <div className="space-y-3 max-w-2xl">
          <p className="text-sm font-medium text-[#9B8AFB]">
            AI Career Discovery · {profile.displayName || "Student"}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Recommended career directions for you
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Based on your background in {profile.fieldOfStudy || profile.educationLevel} and{" "}
            {profile.dailyTime} daily availability, here are three pathways to consider. Select one
            goal to generate your personalized 30-day roadmap.
          </p>
        </div>

        {/* Guidance Note */}
        <div className="flex items-start gap-3 p-4 rounded-xl bg-[#1D3345]/70 border border-white/10 text-xs sm:text-sm text-slate-300">
          <Info className="w-4 h-4 text-[#9B8AFB] shrink-0 mt-0.5" />
          <p>
            These recommendations are AI-assisted guidance based on the profile you shared—not
            guaranteed career or hiring outcomes. You can switch directions or update your profile
            anytime.
          </p>
        </div>

        {roadmapError && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-400/30 flex items-start gap-3 text-sm text-rose-200">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-medium">Roadmap generation paused</p>
              <p className="text-rose-200/90">{roadmapError}</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-[#1D3345] border border-white/10 p-6 space-y-4 animate-pulse"
              >
                <div className="h-4 w-24 bg-white/10 rounded" />
                <div className="h-7 w-3/4 bg-white/15 rounded" />
                <div className="space-y-2 pt-2">
                  <div className="h-3.5 w-full bg-white/10 rounded" />
                  <div className="h-3.5 w-5/6 bg-white/10 rounded" />
                  <div className="h-3.5 w-2/3 bg-white/10 rounded" />
                </div>
                <div className="pt-4 h-11 w-full bg-white/10 rounded-xl" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl bg-[#1D3345] border border-rose-400/30 p-8 text-center space-y-4">
            <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
            <div className="space-y-1 max-w-md mx-auto">
              <h2 className="font-display font-semibold text-lg text-white">
                Could not load career discovery
              </h2>
              <p className="text-sm text-slate-300">{error}</p>
            </div>
            <button
              type="button"
              onClick={runDiscovery}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#36B5A2] text-[#101C2C] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Try Again</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {recommendations.map((career, index) => {
              const isBuilding = buildingForId === career.id;
              const isCurrent = selectedCareerId === career.id;

              return (
                <motion.article
                  key={career.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.18,
                    delay: index * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ y: -2 }}
                  className={`rounded-2xl bg-[#1D3345] border p-6 flex flex-col justify-between gap-6 transition-colors ${
                    isCurrent ? "border-[#36B5A2]" : "border-white/10"
                  }`}
                >
                  <div className="space-y-5">
                    <div>
                      <div className="text-xs text-slate-400 flex items-center gap-2 mb-2">
                        <span className="tabular-nums">Option 0{index + 1}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{career.category}</span>
                        {isCurrent && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#36B5A2] font-medium">Current goal</span>
                          </>
                        )}
                      </div>
                      <h2 className="font-display text-xl font-bold text-white leading-snug">
                        {career.title}
                      </h2>
                    </div>

                    <p className="text-sm text-slate-300 leading-relaxed">{career.overview}</p>

                    <div className="pt-3 border-t border-white/10 space-y-2">
                      <h3 className="text-xs font-semibold text-[#9B8AFB] tracking-wide">
                        Why it may suit you
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed">{career.whyItSuits}</p>
                    </div>

                    <div className="pt-3 border-t border-white/10 space-y-2">
                      <h3 className="text-xs font-semibold text-slate-200 tracking-wide">
                        Core skills required
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {career.requiredSkills.join(" · ")}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/10 space-y-2">
                      <h3 className="text-xs font-semibold text-amber-300 tracking-wide">
                        Skill gaps to build
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {career.skillGaps.length > 0
                          ? career.skillGaps.join(" · ")
                          : "Foundational fluency in core tools"}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/10 space-y-1.5">
                      <h3 className="text-xs font-semibold text-[#36B5A2] tracking-wide">
                        Suggested first step
                      </h3>
                      <p className="text-sm text-white leading-relaxed">
                        {career.suggestedFirstStep}
                      </p>
                    </div>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    disabled={Boolean(buildingForId)}
                    onClick={() => handleChooseCareer(career)}
                    className={`w-full min-h-[48px] px-4 py-3 rounded-xl font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 ${
                      isBuilding
                        ? "bg-[#36B5A2]/80 text-[#101C2C]"
                        : "bg-[#36B5A2] hover:bg-[#2ea391] text-[#101C2C]"
                    }`}
                  >
                    {isBuilding ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Building 30-Day Roadmap...</span>
                      </>
                    ) : (
                      <>
                        <Compass className="w-4 h-4" />
                        <span>{isCurrent ? "Rebuild This Roadmap" : "Select This Career Goal"}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </motion.button>
                </motion.article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
