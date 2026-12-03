import type {
  CareerPathRecommendation,
  CareerRoadmap,
  MentorMessage,
  StudentProfile,
} from "../types/career";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      typeof data?.error === "string" && data.error
        ? data.error
        : `Request failed with status ${response.status}`
    );
  }
  return data as T;
}

export async function discoverCareers(
  profile: StudentProfile
): Promise<CareerPathRecommendation[]> {
  const data = await postJson<{ recommendations: CareerPathRecommendation[] }>(
    "/api/career/discover",
    { profile }
  );
  return data.recommendations;
}

export async function generateRoadmap(
  profile: StudentProfile,
  career: CareerPathRecommendation,
  adjustmentNotes?: string
): Promise<CareerRoadmap> {
  const data = await postJson<{ roadmap: CareerRoadmap }>("/api/roadmap/generate", {
    profile,
    career,
    adjustmentNotes,
  });
  return data.roadmap;
}

export async function sendMentorMessage(params: {
  profile: StudentProfile;
  selectedCareerTitle: string;
  roadmapContext: string;
  history: MentorMessage[];
  userMessage: string;
}): Promise<string> {
  const data = await postJson<{ reply: string }>("/api/mentor/chat", params);
  return data.reply;
}
