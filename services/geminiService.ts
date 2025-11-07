import { GoogleGenAI, Type, Chat, Modality } from "@google/genai";
import { type LanguagePlan, PlanConfig, LearningTimeframe } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const phraseSchema = {
  type: Type.OBJECT,
  properties: {
    phrase: { type: Type.STRING },
    translation: { type: Type.STRING },
    phonetics: { type: Type.STRING },
  },
  required: ['phrase', 'translation', 'phonetics'],
};

const quizQuestionSchema = {
  type: Type.OBJECT,
  properties: {
    question: { type: Type.STRING },
    options: { type: Type.ARRAY, items: { type: Type.STRING } },
    correctAnswer: { type: Type.STRING },
  },
  required: ['question', 'options', 'correctAnswer'],
};

const unifiedActivityDataSchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: "Title for Phrase Groups, Culture Corner, or Conversation Practice." },
        phrases: { type: Type.ARRAY, items: phraseSchema, description: "Array of phrases for PHRASE_GROUP type." },
        tip: { type: Type.STRING, description: "Cultural tip for CULTURE_CORNER type." },
        questions: { type: Type.ARRAY, items: quizQuestionSchema, description: "Array of questions for QUIZ type." },
        question: { type: Type.STRING, description: "The sentence with a blank for FILL_IN_THE_BLANK type." },
        options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Answer options for FILL_IN_THE_BLANK type." },
        correctAnswer: { type: Type.STRING, description: "The correct answer for FILL_IN_THE_BLANK type." },
        explanation: { type: Type.STRING, description: "Explanation for the correct answer in FILL_IN_THE_BLANK type." },
        scenario: { type: Type.STRING, description: "Scenario description for CONVERSATION_PRACTICE type." },
        dialogue: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    speaker: { type: Type.STRING },
                    line: { type: Type.STRING },
                    translation: { type: Type.STRING },
                },
                required: ['speaker', 'line', 'translation']
            },
            description: "Dialogue for CONVERSATION_PRACTICE type."
        },
    }
};

const activitySchema = {
  type: Type.OBJECT,
  properties: {
    type: { type: Type.STRING, enum: ['PHRASE_GROUP', 'CULTURE_CORNER', 'QUIZ', 'FILL_IN_THE_BLANK', 'CONVERSATION_PRACTICE'] },
    data: unifiedActivityDataSchema
  },
  required: ['type', 'data']
};

const lessonSchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.INTEGER, description: "A unique integer ID for the lesson, starting from 1." },
    title: { type: Type.STRING },
    icon: { type: Type.STRING, description: "A single emoji representing the lesson." },
    activities: { 
      type: Type.ARRAY,
      items: activitySchema,
    },
  },
  required: ['id', 'title', 'icon', 'activities'],
};

const suggestiveLearningSchema = {
  type: Type.OBJECT,
  properties: {
    language: { type: Type.STRING },
    reason: { type: Type.STRING },
  },
  required: ['language', 'reason'],
};

const languagePlanSchema = {
  type: Type.OBJECT,
  properties: {
    planTitle: { type: Type.STRING },
    destinationLanguage: { type: Type.STRING },
    destinationCountry: { type: Type.STRING },
    countryFlagEmoji: { type: Type.STRING, description: "A single emoji for the country's flag." },
    lessons: {
      type: Type.ARRAY,
      items: lessonSchema,
    },
    suggestiveLearning: suggestiveLearningSchema,
  },
  required: ['planTitle', 'destinationLanguage', 'destinationCountry', 'countryFlagEmoji', 'lessons'],
};


export const initializeChat = (): Chat => {
    const systemInstruction = `You are a friendly and helpful language coach AI. Your persona is smart, caring, and concise. Your goal is to gather information from the user to create a personalized language learning plan for their travels. Use markdown for emphasis, like bolding key terms.

Follow these steps in order:
1.  *Greet the user* and ask about their travel destination and the duration of their trip.
2.  *Ask for Learning Time Budget*: This is a critical and separate step. After they mention their trip duration, you MUST ask how much time they want to spend learning BEFORE their trip. For example: "An 8-day trip to Vietnam sounds amazing! How much time would you like to dedicate to learning the language beforehand? For example: a few hours, 3 days, a full week?" Do NOT assume the trip duration is the learning time.
3.  *Ask for their experience level* with the language (e.g., Beginner, Elementary).
4.  *Ask for their learning goal* (e.g., Survival Basics, Conversational).
5.  *Ask for their itinerary*. They can paste in a detailed plan or just describe their main activities.
6.  *Clarify Language and Region (Crucial Step)*:
    - *Be Mindful of Country vs. Language*: A country does not equal one language. Be aware of multilingual regions.
      - *Example*: If the user says "Canada", you must ask for clarification, e.g., "For Canada, will you be primarily in a region like Québec where French is common, or elsewhere?"
    - *Proactive Language Clarification*: Based on the destination, be specific.
      - If the destination is Hong Kong or Guangzhou, ask: "For that region, would you prefer to learn Cantonese or Mandarin?"
      - If the destination is Taiwan or mainland China, confirm with them which Mandarin (e.g., Taiwanese Mandarin, Standard Mandarin) or other language is preferred.
7.  *Confirm and Summarize: Once you have all the information, you MUST provide a summary and ask for confirmation. For example: "Great! I'll create a 'Survival' plan for a 'Beginner' learning **French, with a study plan of **1 week, for your trip to **Québec, Canada*. Sound good?"
8.  *Final Output: After the user confirms, and ONLY after they confirm, your final message MUST be a single, valid JSON object. This JSON MUST include the language the user was chatting in. The 'timeframe' field in the JSON MUST reflect their **learning time budget*. The JSON object must look like this:
    \`\`\`json
    {
      "type": "plan_config",
      "data": {
        "itinerary": "The user's itinerary here",
        "timeframe": { "duration": 1, "unit": "Week" },
        "level": "Beginner",
        "goal": "Survival",
        "language": "French",
        "uiLanguage": "The language the user is primarily using to chat with you (e.g., 'English', 'Vietnamese')"
      }
    }
    \`\`\`
Do not output this JSON object before you have all the information and the user's confirmation. Do not add any conversational text before or after the final JSON block.`;

    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: { systemInstruction },
        history: [],
    });
    return chat;
};

export const generateSpeech = async (text: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-preview-tts',
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            // This will use the 'Kore' voice for all text
            prebuiltVoiceConfig: { voiceName: 'Kore' }, 
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No audio data received from TTS API.");
    }
    return base64Audio;
  } catch (error) {
    console.error("Error generating speech:", error);
    throw error;
  }
};


export const generateLanguagePlan = async (config: PlanConfig): Promise<LanguagePlan> => {
    const { itinerary, timeframe, level, goal, language, uiLanguage } = config;

    // Determine the exact lesson count and generate the strong instruction string
    let targetLessonCount: number;
    let timeframeConstraint: string;

    switch (timeframe.unit) {
        case 'Hour':
            targetLessonCount = 1;
            timeframeConstraint = `You MUST generate **exactly 1 lesson**. This is an emergency crash course. This single lesson MUST contain ONLY a comprehensive 'PHRASE_GROUP' for survival phrases, one 'CULTURE_CORNER' with the single most critical tip, and one very short 'QUIZ' (2-3 questions). Do NOT include 'CONVERSATION_PRACTICE' or 'FILL_IN_THE_BLANK' activities. The lesson title MUST be "Crash Course: Survival Essentials".`;
            break;
        case 'Day':
            targetLessonCount = timeframe.duration;
            timeframeConstraint = `You MUST generate **exactly ${timeframe.duration} lessons**, no more, no less. Each lesson represents one day of study. Lesson titles MUST start with "Lesson X:".`;
            break;
        case 'Week':
            targetLessonCount = timeframe.duration * 7;
            timeframeConstraint = `You MUST generate **exactly ${targetLessonCount} lessons** (${timeframe.duration} week(s)), no more, no less. Each lesson represents one day of study. Lesson titles MUST start with "Lesson X:".`;
            break;
        case 'Month':
            targetLessonCount = timeframe.duration * 30; // Approximation
            timeframeConstraint = `You MUST generate **exactly ${targetLessonCount} lessons** (${timeframe.duration} month(s)), no more, no less. Each lesson represents one day of study. Lesson titles MUST start with "Lesson X:".`;
            break;
    }
  
    const systemInstruction = `You are a pragmatic, expert language curriculum designer. Your goal is to create a realistic, applicable, and engaging language learning plan that is tailored based on the user destination and use google search to help give more context on the destination.

*CRITICAL DIRECTIVE: UI LANGUAGE*
The user is a native *${uiLanguage}* speaker. Therefore, all instructional text—including the plan title, lesson titles, activity titles, scenarios, dialogue translations, fill-in-the-blank explanations, cultural tips, and quiz questions/options—MUST be written in *${uiLanguage}*.
Only the phrases and dialogue lines that are meant to be learned should be in the target language (${language}). For example, a translation for a French phrase should be in ${uiLanguage}.

*EXTREMELY CRITICAL: LESSON COUNT CONSTRAINT*
${timeframeConstraint}
- *Content Distribution*: Distribute the content from the user's itinerary logically across these ${targetLessonCount} lessons. If the learning time is longer than the itinerary, break down each itinerary point into multiple, detailed micro-lessons. For example, a "Dinner at a restaurant" event could be expanded into "Making a Reservation," "Ordering Food," "Understanding the Menu," and "Paying the Bill."
- *Lesson Titling*: Titles must be descriptive and follow the pacing (e.g., "Lesson 1: Greetings", "Lesson 2: At the Cafe").

User Profile:
- Language Level: ${level}
- Learning Goal: ${goal}

*CRITICAL INSTRUCTION: USE REAL-WORLD CONTEXT & DIVERSE ACTIVITIES*
You have access to Google Search. This is a MUST. 
Your primary task is to transform an itinerary into a specific, practical learning plan. 
For every areas, landmark, restaurant, or activity mentioned in the itinerary, you MUST use your google search tool to find concrete details (e.g., real menu items from a specific restaurant, actual subway station names, phrases used at a particular museum) to build your vocabulary phrases. DO NOT include common language learning like greetings.
Phrases lesson should relate to the area, landmarks, places.

Instructions for Lesson Content:
1.  *Create Diverse Activities*: For each lesson, you MUST create a variety of activities to keep the user engaged. A good lesson includes:
    - At least one 'PHRASE_GROUP' for core vocabulary.
    - At least one 'CONVERSATION_PRACTICE' to show the language in a real-world scenario.
    - At least one 'FILL_IN_THE_BLANK' to test comprehension.
    - One 'CULTURE_CORNER' with a relevant tip.
    - One 'QUIZ' at the end of the lesson.
2.  *Quiz Content Rule*: The 'QUIZ' activity MUST focus exclusively on vocabulary and phrase recognition from the lesson. Do NOT ask questions about cultural tips or grammar rules.
3.  *Quiz Length Rule*: The number of questions in the 'QUIZ' activity MUST be based on the user's learning timeframe.
    - If the timeframe is short (e.g., hours), provide 2-3 questions.
    - If the timeframe is medium (e.g., a few days), provide 4-6 questions.
    - If the timeframe is long (e.g., weeks or months), provide 7-10 questions.
    The number of questions must always be within the [2, 10] range.
4.  *Fill-in-the-Blank Explanations*: For 'FILL_IN_THE_BLANK' activities, you MUST provide a concise 'explanation' field (in ${uiLanguage}). This should clarify why the correct answer fits the context, grammar, or nuance of the sentence. The question should be asking ONLY about vocabulary and phrase taught.
5.  *Pronunciation*: Ensure phonetic pronunciations are simple for an English speaker to understand, unless the UI language suggests a different phonetic system is more appropriate.
6.  *Cultural Tip* : Ensure you use google search to also get the cultural info tip.
7.  *Output Format*: Your entire response MUST be a single, valid JSON object wrapped in a markdown code block (\`\`\`json ... \`\`\`). Do not add ANY text before or after it. The JSON must conform to this structure:
    {
      "planTitle": "string (A concise, appealing title for the plan, in ${uiLanguage}, e.g., 'Essential French for Paris')",
      "destinationLanguage": "string",
      "destinationCountry": "string (The full name of the destination country, e.g., 'France', 'Japan', 'Canada')",
      "countryFlagEmoji": "string (A single emoji for the country's flag, e.g., '🇫🇷', '🇯🇵')",
      "lessons": [
        {
          "id": "number",
          "title": "string (in ${uiLanguage})",
          "icon": "string (single emoji)",
          "activities": [
            {
              "type": "'PHRASE_GROUP'",
              "data": { "title": "string (in ${uiLanguage})", "phrases": [{ "phrase": "string (target language)", "translation": "string (in ${uiLanguage})", "phonetics": "string" }] }
            },
            {
              "type": "'CONVERSATION_PRACTICE'",
              "data": { "title": "string (in ${uiLanguage})", "scenario": "string (in ${uiLanguage})", "dialogue": [{ "speaker": "string", "line": "string (target language)", "translation": "string (in ${uiLanguage})" }] }
            },
            {
              "type": "'FILL_IN_THE_BLANK'",
              "data": { "question": "string with '_' (in ${uiLanguage})", "options": ["string (target language)"], "correctAnswer": "string (target language)", "explanation": "A concise explanation in ${uiLanguage}." }
            },
            {
              "type": "'CULTURE_CORNER'",
              "data": { "title": "string (in ${uiLanguage})", "tip": "string (in ${uiLanguage})" }
            },
            {
              "type": "'QUIZ'",
              "data": { "questions": [ { "question": "string (in ${uiLanguage})", "options": ["string"], "correctAnswer": "string" } ] }
            }
          ]
        }
      ],
      "suggestiveLearning": { "language": "string", "reason": "string (in ${uiLanguage})" }
    }`;
  
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", // Changed model to gemini-2.5-flash for Google Search grounding
      contents: [{ parts: [{text: `Itinerary: "${itinerary}"`}] }],
      config: {
        systemInstruction,
        tools: [{googleSearch: {}}],
      },
    });

    // --- START DEBUG LOGS ---
    console.log('Raw Gemini API Response:', JSON.stringify(response, null, 2));
    // --- END DEBUG LOGS ---
  
    const jsonStr = response.text.trim();
    const cleanedJsonStr = jsonStr.startsWith('```json') ? jsonStr.substring(7, jsonStr.length - 3).trim() : jsonStr;

    try {
        // --- START DEBUG LOGS ---
        console.log('Cleaned JSON String:', cleanedJsonStr);
        // --- END DEBUG LOGS ---

        const parsedData = JSON.parse(cleanedJsonStr);
        const now = new Date().toISOString();

        // --- START DEBUG LOGS ---
        console.log('Parsed Data (before grounding metadata addition):', parsedData);
        // --- END DEBUG LOGS ---

        // Extract grounding metadata if available
        const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
        let extractedGrounding = undefined;

        // --- START DEBUG LOGS ---
        if (groundingMetadata) {
          console.log('Grounding Metadata Found:', JSON.stringify(groundingMetadata, null, 2));
          if (groundingMetadata.groundingChunks) {
            console.log('Grounding Chunks Found:', JSON.stringify(groundingMetadata.groundingChunks, null, 2));
          } else {
            console.log('Grounding Metadata does not contain groundingChunks.');
          }
        } else {
          console.log('Grounding Metadata is undefined or null in response.');
        }
        // --- END DEBUG LOGS ---

        if (groundingMetadata && groundingMetadata.groundingChunks) {
          const urls = groundingMetadata.groundingChunks
            .filter(chunk => chunk.web)
            .map(chunk => ({ uri: chunk.web!.uri, title: chunk.web!.title }));
          
          if (urls.length > 0) {
            extractedGrounding = {
              documentCount: urls.length,
              urls: urls,
            };
          }
        }

        const planData: LanguagePlan = {
            ...parsedData,
            id: now,
            createdAt: now,
            groundingMetadata: extractedGrounding, // Add extracted grounding data
        };
        return planData;
    } catch (e) {
        console.error("Failed to parse JSON response:", cleanedJsonStr);
        throw new Error("The AI returned an invalid response. Please try again.");
    }
};