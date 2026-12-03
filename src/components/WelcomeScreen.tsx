import { ArrowRight, Compass } from "lucide-react";
import { motion } from "motion/react";

interface WelcomeScreenProps {
  onStart: () => void;
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  return (
    <div className="min-h-screen bg-[#101C2C] text-white flex flex-col">
      {/* Clean Top Wordmark */}
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#1D3345] border border-white/10 flex items-center justify-center text-[#36B5A2]">
            <Compass className="w-5 h-5" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight text-white whitespace-nowrap shrink-0">
            RIGHT PATH AI
          </span>
        </div>
        <span className="text-xs text-slate-400 tracking-wide">2.0</span>
      </header>

      {/* Main Focal Hero */}
      <main className="relative flex-1 w-full overflow-hidden flex items-center">
        {/* Low-intensity blurred pathway backdrop positioned behind hero & CTA */}
        <motion.div
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-0 flex items-end justify-center overflow-hidden"
        >
          <img
            src="/src/assets/images/pathly_hero_compass_1796303297953.jpg"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-28 blur-[6px] scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#101C2C] via-[#101C2C]/70 to-[#101C2C]/90" />
          <div className="absolute bottom-[16%] left-1/2 -translate-x-1/2 w-[380px] sm:w-[520px] h-[220px] rounded-full bg-gradient-to-r from-[#36B5A2]/25 via-[#9B8AFB]/20 to-[#36B5A2]/25 blur-3xl" />
        </motion.div>

        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 py-12 md:py-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6 flex flex-col items-center"
          >
            <p className="text-sm font-medium text-[#36B5A2]">
              Discover your direction. Build your future.
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight leading-[1.1] text-white max-w-3xl">
              Your future starts with one clear path.
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              RIGHT PATH AI is your personal career operating system. Tell us about your
              education, interests, current skills, and daily availability—and turn career
              confusion into tailored career matches, a 30-day roadmap, and focused daily
              action.
            </p>

            <div className="relative pt-4">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-full bg-gradient-to-r from-[#36B5A2]/30 via-[#9B8AFB]/25 to-[#36B5A2]/30 blur-2xl"
              />
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.12, ease: [0.16, 1, 0.3, 1] }}
                onClick={onStart}
                className="relative inline-flex items-center justify-center gap-3 px-8 py-4 min-h-[54px] rounded-xl bg-[#36B5A2] hover:bg-[#2ea391] text-[#101C2C] font-display font-bold text-base transition-colors shadow-lg shadow-[#36B5A2]/25 cursor-pointer"
              >
                <span>Start My Journey</span>
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
