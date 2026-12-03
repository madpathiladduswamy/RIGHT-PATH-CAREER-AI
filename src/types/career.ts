export type AppScreen = 'welcome' | 'onboarding' | 'discovery' | 'app';

export type NavTab = 'home' | 'roadmap' | 'planner' | 'mentor' | 'profile';

export type DailyTimeOption = '20 min' | '45 min' | '1 hour' | '2+ hours';

export type LearningStyleOption =
  | 'Hands-on Projects'
  | 'Video & Visuals'
  | 'Structured Reading'
  | 'Mixed Practice';

export type SkillLevelOption = 'Complete Beginner' | 'Some Basics' | 'Intermediate' | 'Advanced';

export interface StudentProfile {
  displayName: string;
  educationLevel: string;
  academicYear: string;
  fieldOfStudy: string;
  interests: string[];
  currentSkills: string[];
  experienceLevel: SkillLevelOption;
  careerGoalsInput: string;
  dailyTime: DailyTimeOption;
  learningStyle: LearningStyleOption;
}

export type CareerCategory =
  | 'software'
  | 'data'
  | 'design'
  | 'business'
  | 'cybersecurity'
  | 'engineering'
  | 'science'
  | 'media';

export interface CareerPathRecommendation {
  id: string;
  title: string;
  category: CareerCategory;
  overview: string;
  whyItSuits: string;
  requiredSkills: string[];
  skillGaps: string[];
  suggestedFirstStep: string;
  starterProjects: string[];
}

export interface LearningResource {
  title: string;
  provider: string;
  url: string;
  type: 'Course' | 'Documentation' | 'Practice' | 'Video' | 'Guide';
}

export interface DailyTask {
  id: string;
  dayNumber: number;
  weekNumber: number;
  title: string;
  description: string;
  estimatedMinutes: number;
  skillFocus: string;
  deliverable: string;
}

export interface RoadmapWeek {
  weekNumber: number;
  title: string;
  summary: string;
  learningObjectives: string[];
  skillsToDevelop: string[];
  expectedOutcomes: string[];
  suggestedResources: LearningResource[];
  tasks: DailyTask[];
}

export interface CareerRoadmap {
  careerTitle: string;
  careerCategory: CareerCategory;
  generatedAt: string;
  dailyTimeBudget: string;
  weeks: RoadmapWeek[];
}

export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  type: 'Internship Portal' | 'Competition' | 'Certification' | 'Learning Resource' | 'Student Program';
  categories: CareerCategory[];
  description: string;
  url: string;
  costLabel: 'Free' | 'Free Tier / Financial Aid' | 'Free for Students';
}
