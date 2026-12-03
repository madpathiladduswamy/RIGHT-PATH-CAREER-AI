import { useMemo, useState } from "react";
import { ExternalLink, FolderGit2, Globe } from "lucide-react";
import type { CareerPathRecommendation, OpportunityItem } from "../types/career";
import { VERIFIED_OPPORTUNITIES } from "../data/opportunities";

interface OpportunitiesSectionProps {
  career: CareerPathRecommendation;
  compact?: boolean;
}

type TypeFilter =
  | "All"
  | "Internship Portal"
  | "Competition"
  | "Certification"
  | "Learning Resource"
  | "Student Program";

const TYPE_FILTERS: TypeFilter[] = [
  "All",
  "Internship Portal",
  "Competition",
  "Certification",
  "Learning Resource",
  "Student Program",
];

export function OpportunitiesSection({ career, compact = false }: OpportunitiesSectionProps) {
  const [filter, setFilter] = useState<TypeFilter>("All");
  const [showAll, setShowAll] = useState(!compact);

  const prioritizedItems = useMemo(() => {
    const matching = VERIFIED_OPPORTUNITIES.filter((item) =>
      item.categories.includes(career.category)
    );
    const others = VERIFIED_OPPORTUNITIES.filter(
      (item) => !item.categories.includes(career.category)
    );
    const combined = [...matching, ...others];
    if (filter === "All") return combined;
    return combined.filter((item) => item.type === filter);
  }, [career.category, filter]);

  const visibleItems: OpportunityItem[] = showAll
    ? prioritizedItems
    : prioritizedItems.slice(0, 4);

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#36B5A2]">
            Opportunities & Resources · {career.title}
          </p>
          <h2 className="font-display text-xl font-bold text-white">
            Starter projects & official external portals
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Official platforms and portals relevant to your direction. External links open in a new
            tab—always check current eligibility and dates directly on each host site.
          </p>
        </div>

        {compact && prioritizedItems.length > 4 && (
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#1D3345] border border-white/10 hover:border-white/25 text-xs font-medium text-slate-200 transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            {showAll ? "Show Fewer" : `View All (${prioritizedItems.length})`}
          </button>
        )}
      </div>

      {/* Personalized Starter Portfolio Projects */}
      {career.starterProjects && career.starterProjects.length > 0 && (
        <div className="rounded-2xl bg-[#1D3345] border border-white/10 p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9B8AFB]">
            <FolderGit2 className="w-4 h-4" />
            <span>Recommended Portfolio Projects You Can Start Now</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {career.starterProjects.map((proj, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-[#101C2C] border border-white/10 space-y-1"
              >
                <div className="text-xs text-slate-400 font-mono tabular-nums">
                  Project 0{idx + 1} · {career.title}
                </div>
                <p className="text-sm text-white leading-relaxed">{proj}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {TYPE_FILTERS.map((t) => {
          const active = filter === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? "bg-[#36B5A2] border-[#36B5A2] text-[#101C2C] font-semibold"
                  : "bg-[#1D3345] border-white/10 text-slate-300 hover:border-white/25"
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>

      {/* Opportunity Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleItems.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-2xl bg-[#1D3345] border border-white/10 hover:border-[#36B5A2]/60 p-5 flex flex-col justify-between gap-4 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                <span>
                  {item.type} · {item.organization}
                </span>
                <span className="inline-flex items-center gap-1 text-[#36B5A2] shrink-0">
                  <Globe className="w-3.5 h-3.5" />
                  <span>External</span>
                </span>
              </div>
              <h3 className="font-display font-bold text-base text-white group-hover:text-[#36B5A2] transition-colors">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {item.description}
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
              <span className="text-slate-400">{item.costLabel}</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-white group-hover:text-[#36B5A2]">
                <span>Open Official Site</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
