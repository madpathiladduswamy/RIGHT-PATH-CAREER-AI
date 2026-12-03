import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import type {
  CareerPathRecommendation,
  CareerRoadmap,
  StudentProfile,
} from "./src/types/career.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PRIMARY_MODEL = "gemini-4-hydrogen";
const FALLBACK_MODEL = "gemini-3.1-flash-lite";

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error("GEMINI_API_KEY_MISSING");
    err.name = "GEMINI_API_KEY_MISSING";
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function sanitizeText(val: unknown, maxLen = 400): string {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

function sanitizeStringArray(val: unknown, maxItems = 15, maxItemLen = 60): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === "string")
    .map((s) => s.trim().slice(0, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeProfile(raw: unknown): StudentProfile | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Record<string, unknown>;
  return {
    displayName: sanitizeText(p.displayName, 60) || "Student",
    educationLevel: sanitizeText(p.educationLevel, 60) || "College / University",
    academicYear: sanitizeText(p.academicYear, 60) || "Exploring",
    fieldOfStudy: sanitizeText(p.fieldOfStudy, 100) || "General Studies",
    interests: sanitizeStringArray(p.interests, 15, 50),
    currentSkills: sanitizeStringArray(p.currentSkills, 20, 50),
    experienceLevel: (sanitizeText(p.experienceLevel, 40) as StudentProfile["experienceLevel"]) || "Complete Beginner",
    careerGoalsInput: sanitizeText(p.careerGoalsInput, 300),
    dailyTime: (sanitizeText(p.dailyTime, 20) as StudentProfile["dailyTime"]) || "45 min",
    learningStyle: (sanitizeText(p.learningStyle, 40) as StudentProfile["learningStyle"]) || "Mixed Practice",
  };
}

function isSafeHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function parseMinutesBudget(dailyTime: string): number {
  if (dailyTime.includes("20")) return 20;
  if (dailyTime.includes("45")) return 45;
  if (dailyTime.includes("1")) return 60;
  if (dailyTime.includes("2")) return 120;
  return 45;
}

let primaryModelCooldownUntil = 0;

function isRateLimitError(error: unknown): boolean {
  const errObj = error as { message?: string; status?: number };
  const msg = errObj?.message || "";
  return errObj?.status === 429 || msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED");
}

function isDailyQuotaError(error: unknown): boolean {
  const msg = (error as { message?: string })?.message || "";
  return msg.includes("PerDay") || msg.includes("per day");
}

async function generateWithFallback(
  ai: GoogleGenAI,
  params: {
    contents: string;
    systemInstruction: string;
    responseMimeType?: string;
    responseSchema?: unknown;
  }
) {
  const baseConfig = {
    systemInstruction: params.systemInstruction,
    ...(params.responseMimeType ? { responseMimeType: params.responseMimeType } : {}),
    ...(params.responseSchema ? { responseSchema: params.responseSchema } : {}),
  };

  const callFallback = async () => {
    try {
      return await ai.models.generateContent({
        model: FALLBACK_MODEL,
        contents: params.contents,
        config: baseConfig,
      });
    } catch (err) {
      // If it's a brief per-minute burst (not daily limit), retry once after 1.5s
      if (isRateLimitError(err) && !isDailyQuotaError(err)) {
        await new Promise((r) => setTimeout(r, 1500));
        return await ai.models.generateContent({
          model: FALLBACK_MODEL,
          contents: params.contents,
          config: baseConfig,
        });
      }
      throw err;
    }
  };

  if (Date.now() < primaryModelCooldownUntil) {
    return await callFallback();
  }

  try {
    return await ai.models.generateContent({
      model: PRIMARY_MODEL,
      contents: params.contents,
      config: {
        ...baseConfig,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
  } catch (primaryError) {
    if (isRateLimitError(primaryError)) {
      if (isDailyQuotaError(primaryError)) {
        primaryModelCooldownUntil = Date.now() + 10 * 60 * 1000;
      }
      console.warn(
        `[PATHLY API] ${PRIMARY_MODEL} quota/rate-limit reached; using ${FALLBACK_MODEL}.`
      );
      try {
        return await callFallback();
      } catch (fallbackError) {
        if (isRateLimitError(fallbackError)) {
          throw fallbackError;
        }
        throw primaryError;
      }
    }
    throw primaryError;
  }
}

function handleGeminiError(res: Response, error: unknown, context: string) {
  const errObj = error as { message?: string; status?: number; name?: string };
  const msg = errObj?.message || "";

  if (errObj?.name === "GEMINI_API_KEY_MISSING" || msg.includes("GEMINI_API_KEY_MISSING")) {
    console.warn(`[PATHLY API - ${context}]: GEMINI_API_KEY missing`);
    return res.status(503).json({
      error: "AI service is not configured yet. Please ensure GEMINI_API_KEY is set in Settings > Secrets.",
      code: "MISSING_API_KEY",
    });
  }

  if (isRateLimitError(error)) {
    console.warn(`[PATHLY API - ${context}]: Rate limit / quota reached (429)`);
    return res.status(429).json({
      error:
        "Free-tier AI request limit reached. Please wait a minute and try again, or select a billing-enabled API key in Settings > Secrets.",
      code: "RATE_LIMIT",
    });
  }

  if (msg.includes("403") || msg.includes("PERMISSION_DENIED") || msg.includes("API_KEY_INVALID")) {
    console.warn(`[PATHLY API - ${context}]: Authorization error (403)`);
    return res.status(403).json({
      error: "The Gemini API key could not be authorized. Please check your key in Settings > Secrets.",
      code: "API_KEY_ERROR",
    });
  }

  console.error(`[PATHLY API Error - ${context}]:`, error);
  return res.status(500).json({
    error: "Could not complete the AI request right now. Please try again in a moment.",
    code: "AI_ERROR",
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  // Health check
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok" });
  });

  // 1. AI Career Discovery
  app.post("/api/career/discover", async (req: Request, res: Response) => {
    try {
      const profile = sanitizeProfile(req.body?.profile);
      if (!profile) {
        return res.status(400).json({ error: "Invalid student profile data." });
      }

      const ai = getAiClient();

      const prompt = `Analyze this student's profile and recommend up to 3 realistic, well-matched career paths.

Student Profile:
- Name: ${profile.displayName}
- Education Level: ${profile.educationLevel} (${profile.academicYear})
- Field of Study / Course: ${profile.fieldOfStudy}
- Interests: ${profile.interests.length > 0 ? profile.interests.join(", ") : "Open / exploring"}
- Current Skills: ${profile.currentSkills.length > 0 ? profile.currentSkills.join(", ") : "Starting from scratch"}
- Experience Level: ${profile.experienceLevel}
- Career Ideas / Goals: ${profile.careerGoalsInput || "Not yet decided"}
- Daily Learning Time: ${profile.dailyTime}
- Preferred Learning Style: ${profile.learningStyle}

Requirements:
1. Return exactly 3 distinct, practical career paths suited to this student's background, interests, and realistic entry points.
2. For "whyItSuits", explicitly connect the recommendation to their stated field of study, interests, or skills.
3. For "skillGaps", identify concrete skills they still need compared to their current skills.
4. For "suggestedFirstStep", give one clear action they can do in ${profile.dailyTime} today.
5. For "starterProjects", give 2 beginner-friendly portfolio project ideas relevant to that career path.
6. Set "category" to one of: software, data, design, business, cybersecurity, engineering, science, media.
7. Keep tone supportive, honest, beginner-friendly, and realistic—no exaggerated promises.`;

      const response = await generateWithFallback(ai, {
        contents: prompt,
        systemInstruction:
          "You are RIGHT PATH AI, an honest, structured student career advisor. Provide realistic career guidance tailored strictly to the student's actual education, skills, interests, and available time. Never claim guaranteed employment outcomes.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  category: { type: Type.STRING },
                  overview: { type: Type.STRING },
                  whyItSuits: { type: Type.STRING },
                  requiredSkills: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  skillGaps: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  suggestedFirstStep: { type: Type.STRING },
                  starterProjects: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: [
                  "id",
                  "title",
                  "category",
                  "overview",
                  "whyItSuits",
                  "requiredSkills",
                  "skillGaps",
                  "suggestedFirstStep",
                  "starterProjects",
                ],
              },
            },
          },
          required: ["recommendations"],
        },
      });

      const rawJson = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawJson) as { recommendations?: CareerPathRecommendation[] };
      const validCategories = new Set([
        "software",
        "data",
        "design",
        "business",
        "cybersecurity",
        "engineering",
        "science",
        "media",
      ]);

      const recommendations = (parsed.recommendations || []).slice(0, 3).map((rec, idx) => ({
        id: sanitizeText(rec.id, 40) || `path-${idx + 1}`,
        title: sanitizeText(rec.title, 80) || "Career Path",
        category: validCategories.has(rec.category) ? rec.category : "software",
        overview: sanitizeText(rec.overview, 500),
        whyItSuits: sanitizeText(rec.whyItSuits, 500),
        requiredSkills: sanitizeStringArray(rec.requiredSkills, 8, 50),
        skillGaps: sanitizeStringArray(rec.skillGaps, 6, 50),
        suggestedFirstStep: sanitizeText(rec.suggestedFirstStep, 300),
        starterProjects: sanitizeStringArray(rec.starterProjects, 3, 120),
      }));

      if (recommendations.length === 0) {
        return res.status(502).json({ error: "No recommendations were returned. Please try again." });
      }

      res.json({ recommendations });
    } catch (error) {
      handleGeminiError(res, error, "career/discover");
    }
  });

  // 2. AI 30-Day Personalized Roadmap Generation
  app.post("/api/roadmap/generate", async (req: Request, res: Response) => {
    try {
      const profile = sanitizeProfile(req.body?.profile);
      const career = req.body?.career as CareerPathRecommendation | undefined;
      const adjustmentNotes = sanitizeText(req.body?.adjustmentNotes, 400);

      if (!profile || !career || typeof career.title !== "string") {
        return res.status(400).json({ error: "Profile and selected career path are required." });
      }

      const minutesBudget = parseMinutesBudget(profile.dailyTime);
      const ai = getAiClient();

      const prompt = `Build a personalized, realistic 30-day learning roadmap divided into 4 weekly phases for this student.

Student Profile:
- Name: ${profile.displayName}
- Education: ${profile.educationLevel} (${profile.academicYear}) in ${profile.fieldOfStudy}
- Current Skills: ${profile.currentSkills.join(", ") || "None listed yet"}
- Experience Level: ${profile.experienceLevel}
- Daily Time Budget: ${profile.dailyTime} (~${minutesBudget} minutes per day)
- Preferred Learning Style: ${profile.learningStyle}

Selected Career Goal:
- Title: ${sanitizeText(career.title, 100)}
- Skill Gaps to Address: ${(career.skillGaps || []).join(", ")}
- Core Skills Needed: ${(career.requiredSkills || []).join(", ")}
${adjustmentNotes ? `\nStudent Adjustment Request: ${adjustmentNotes}` : ""}

Requirements:
1. Create exactly 4 weekly phases (weekNumber 1, 2, 3, 4) spanning Days 1 to 30.
2. Week 1: Days 1-7 (7 tasks). Week 2: Days 8-14 (7 tasks). Week 3: Days 15-21 (7 tasks). Week 4: Days 22-30 (7 tasks covering key days up to Day 30, e.g., Days 22, 23, 24, 25, 27, 29, 30, or 7-9 tasks). Actually make 7 tasks in Weeks 1-3 and 9 tasks in Week 4 (or 7 tasks per week = 28 daily tasks across 30 days) — let's do 7 tasks per week for Weeks 1-3 (Days 1-21) and 9 tasks for Week 4 (Days 22-30) OR 7 tasks per week if concise. Wait: 7+7+7+7 = 28 tasks (with rest/review days implied) or 7+7+7+9 = 30 tasks! Let's aim for 7 tasks per week (28 structured tasks across Days 1-30, e.g., Day 1..7, 8..14, 15..21, 22, 23, 24, 25, 26, 28, 30) so JSON generation stays fast, crisp, and never truncates!
3. Every task's "estimatedMinutes" MUST fit realistically within ${minutesBudget} minutes.
4. Every task must be specific to "${career.title}", aligned with their ${profile.learningStyle} preference and ${profile.experienceLevel} level—no generic filler like "Study hard".
5. For "suggestedResources", ONLY include well-known, real, evergreen public learning platforms using their canonical root or main learn URL (for example: https://developer.mozilla.org, https://www.freecodecamp.org, https://www.khanacademy.org, https://www.coursera.org, https://roadmap.sh, https://www.kaggle.com/learn, https://learn.microsoft.com, https://www.edx.org, https://www.figma.com/resource-library/, https://docs.python.org/3/tutorial/). Do NOT guess deep URLs or invent unknown sites.
6. Set resource "type" to one of: Course, Documentation, Practice, Video, Guide.`;

      const response = await generateWithFallback(ai, {
        contents: prompt,
        systemInstruction:
          "You are RIGHT PATH AI's curriculum architect. Generate structured, sequential, realistic 30-day student roadmaps calibrated to exact daily minutes and current skill level. Never fabricate obscure URLs.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            weeks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  weekNumber: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  learningObjectives: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  skillsToDevelop: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  expectedOutcomes: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  suggestedResources: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        provider: { type: Type.STRING },
                        url: { type: Type.STRING },
                        type: { type: Type.STRING },
                      },
                      required: ["title", "provider", "url", "type"],
                    },
                  },
                  tasks: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        dayNumber: { type: Type.INTEGER },
                        title: { type: Type.STRING },
                        description: { type: Type.STRING },
                        estimatedMinutes: { type: Type.INTEGER },
                        skillFocus: { type: Type.STRING },
                        deliverable: { type: Type.STRING },
                      },
                      required: [
                        "dayNumber",
                        "title",
                        "description",
                        "estimatedMinutes",
                        "skillFocus",
                        "deliverable",
                      ],
                    },
                  },
                },
                required: [
                  "weekNumber",
                  "title",
                  "summary",
                  "learningObjectives",
                  "skillsToDevelop",
                  "expectedOutcomes",
                  "suggestedResources",
                  "tasks",
                ],
              },
            },
          },
          required: ["weeks"],
        },
      });

      const rawJson = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawJson) as {
        weeks?: Array<{
          weekNumber: number;
          title: string;
          summary: string;
          learningObjectives: string[];
          skillsToDevelop: string[];
          expectedOutcomes: string[];
          suggestedResources: Array<{ title: string; provider: string; url: string; type: string }>;
          tasks: Array<{
            dayNumber: number;
            title: string;
            description: string;
            estimatedMinutes: number;
            skillFocus: string;
            deliverable: string;
          }>;
        }>;
      };

      const validResourceTypes = new Set(["Course", "Documentation", "Practice", "Video", "Guide"]);

      const weeks = (parsed.weeks || []).slice(0, 4).map((w, wIdx) => {
        const weekNumber = wIdx + 1;
        return {
          weekNumber,
          title: sanitizeText(w.title, 100) || `Week ${weekNumber}`,
          summary: sanitizeText(w.summary, 300),
          learningObjectives: sanitizeStringArray(w.learningObjectives, 5, 160),
          skillsToDevelop: sanitizeStringArray(w.skillsToDevelop, 6, 60),
          expectedOutcomes: sanitizeStringArray(w.expectedOutcomes, 4, 160),
          suggestedResources: (w.suggestedResources || [])
            .slice(0, 4)
            .filter((r) => typeof r?.url === "string" && isSafeHttpsUrl(r.url))
            .map((r) => ({
              title: sanitizeText(r.title, 80) || "Learning Resource",
              provider: sanitizeText(r.provider, 50) || "Official Platform",
              url: r.url.trim(),
              type: (validResourceTypes.has(r.type) ? r.type : "Guide") as
                | "Course"
                | "Documentation"
                | "Practice"
                | "Video"
                | "Guide",
            })),
          tasks: (w.tasks || []).slice(0, 9).map((t, tIdx) => ({
            id: `w${weekNumber}-d${t.dayNumber || weekNumber * 7 - 6 + tIdx}-t${tIdx + 1}`,
            dayNumber:
              typeof t.dayNumber === "number" && t.dayNumber >= 1 && t.dayNumber <= 30
                ? Math.round(t.dayNumber)
                : (weekNumber - 1) * 7 + tIdx + 1,
            weekNumber,
            title: sanitizeText(t.title, 100) || `Day Task ${tIdx + 1}`,
            description: sanitizeText(t.description, 320),
            estimatedMinutes:
              typeof t.estimatedMinutes === "number" && t.estimatedMinutes > 0
                ? Math.min(Math.round(t.estimatedMinutes), 180)
                : minutesBudget,
            skillFocus: sanitizeText(t.skillFocus, 60) || "Core Skill",
            deliverable: sanitizeText(t.deliverable, 160) || "Short reflection or practice output",
          })),
        };
      });

      if (weeks.length === 0) {
        return res.status(502).json({ error: "Could not build roadmap phases. Please try again." });
      }

      const roadmap: CareerRoadmap = {
        careerTitle: sanitizeText(career.title, 100),
        careerCategory: career.category || "software",
        generatedAt: new Date().toISOString(),
        dailyTimeBudget: profile.dailyTime,
        weeks,
      };

      res.json({ roadmap });
    } catch (error) {
      handleGeminiError(res, error, "roadmap/generate");
    }
  });

  // 3. AI Career Mentor Chat
  app.post("/api/mentor/chat", async (req: Request, res: Response) => {
    try {
      const profile = sanitizeProfile(req.body?.profile);
      const userMessage = sanitizeText(req.body?.userMessage, 1500);
      const selectedCareerTitle = sanitizeText(req.body?.selectedCareerTitle, 100);
      const roadmapContext = sanitizeText(req.body?.roadmapContext, 1000);
      const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];

      if (!userMessage) {
        return res.status(400).json({ error: "Please enter a question for your AI Mentor." });
      }

      const ai = getAiClient();

      const historyText = rawHistory
        .slice(-8)
        .filter(
          (m: unknown): m is { role: string; content: string } =>
            Boolean(m && typeof m === "object" && "role" in m && "content" in m)
        )
        .map((m: { role: string; content: string }) => {
          const speaker = m.role === "assistant" ? "Mentor" : "Student";
          return `${speaker}: ${sanitizeText(m.content, 800)}`;
        })
        .join("\n");

      const systemInstruction = `You are RIGHT PATH AI Mentor, a calm, practical, encouraging career mentor for students.

Student Context:
- Name: ${profile?.displayName || "Student"}
- Education: ${profile?.educationLevel || "Student"} (${profile?.academicYear || ""}) in ${profile?.fieldOfStudy || "General"}
- Experience Level: ${profile?.experienceLevel || "Beginner"}
- Current Skills: ${profile?.currentSkills?.join(", ") || "Starting out"}
- Interests: ${profile?.interests?.join(", ") || "Exploring"}
- Daily Study Budget: ${profile?.dailyTime || "45 min"}
- Learning Style: ${profile?.learningStyle || "Mixed Practice"}
- Selected Career Goal: ${selectedCareerTitle || "Not selected yet"}
${roadmapContext ? `- Current Roadmap Status: ${roadmapContext}` : ""}

Strict Guidelines:
1. Give beginner-friendly, clear, actionable advice tailored to this student's actual profile, skill gaps, and daily time budget.
2. Answer questions on career choices, learning sequences, portfolio projects, resume/interview preparation, and practical next steps.
3. NEVER fabricate live job openings, company vacancies, deadlines, salaries presented as guaranteed facts, or unavailable live data. If asked about current open roles or live deadlines, clearly explain that you don't have live vacancy feeds and suggest how they can search official portals safely.
4. Keep responses concise, structured with clean bullet points or numbered steps when helpful, and never use raw HTML.`;

      const prompt = historyText
        ? `Previous conversation:\n${historyText}\n\nStudent's new message: ${userMessage}`
        : userMessage;

      const response = await generateWithFallback(ai, {
        contents: prompt,
        systemInstruction,
      });

      const reply = response.text?.trim();
      if (!reply) {
        return res.status(502).json({ error: "Mentor did not return a response. Please try again." });
      }

      res.json({ reply });
    } catch (error) {
      handleGeminiError(res, error, "mentor/chat");
    }
  });

  // Vite middleware in dev, static assets in production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`RIGHT PATH AI 2.0 server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
