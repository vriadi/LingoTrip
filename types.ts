import type { GoogleGenAI, GenerateContentResponse } from "@google/genai";

export type TimeUnit = 'Hour' | 'Day' | 'Week' | 'Month';
export type UserLevel = 'Beginner' | 'Elementary';
export type UserGoal = 'Survival' | 'Conversational';

export interface LearningTimeframe {
  duration: number;
  unit: TimeUnit;
}

export interface PlanConfig {
  itinerary: string;
  timeframe: LearningTimeframe;
  level: UserLevel;
  goal: UserGoal;
  language: string;
  uiLanguage: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
  isPending?: boolean;
}

export interface Phrase {
  phrase: string;
  translation: string;
  phonetics: string;
}

export interface PhraseGroup {
  title: string;
  phrases: Phrase[];
}

export interface CultureCorner {
  title:string;
  tip: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

// --- New Activity-Based Lesson Structure ---

export interface PhraseGroupActivity {
  type: 'PHRASE_GROUP';
  data: PhraseGroup;
}

export interface CultureCornerActivity {
  type: 'CULTURE_CORNER';
  data: CultureCorner;
}

export interface QuizActivity {
  type: 'QUIZ';
  data: {
    questions: QuizQuestion[];
  };
}

export interface FillInTheBlankActivity {
  type: 'FILL_IN_THE_BLANK';
  data: {
    // A sentence with '___' as a placeholder for the blank.
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  };
}

export interface ConversationPracticeActivity {
  type: 'CONVERSATION_PRACTICE';
  data: {
    title: string;
    scenario: string;
    dialogue: {
      speaker: string;
      line: string;
      translation: string;
    }[];
  };
}

export type Activity = 
  | PhraseGroupActivity
  | CultureCornerActivity
  | QuizActivity
  | FillInTheBlankActivity
  | ConversationPracticeActivity;


export interface Lesson {
  id: number;
  title: string;
  icon: string;
  activities: Activity[];
}

export interface SuggestiveLearning {
  language: string;
  reason: string;
}

export interface LanguagePlan {
  id: string; // Added for unique identification and history management
  createdAt: string; // Added for sorting and history management
  planTitle: string;
  destinationLanguage: string;
  destinationCountry: string;
  countryFlagEmoji: string;
  lessons: Lesson[];
  suggestiveLearning?: SuggestiveLearning;
  groundingMetadata?: { // Made optional as it might not always be present
    documentCount: number;
    urls: { uri: string; title?: string }[];
  };
}