import React, { useState, useRef } from 'react';
import type { Lesson, Activity } from '../types';
import { getLanguageCode } from '../utils/languageUtils';
import { ArrowLeftIcon, CheckCircleIcon } from './icons';
import { generateSpeech } from '../services/geminiService'; // Fix: Import generateSpeech
import { decode, decodeAudioData } from '../utils/audioUtils';

// Import newly created activity components
import { PhraseGroupCard } from './activities/PhraseGroupCard';
import { ConversationPracticeView } from './activities/ConversationPracticeView';
import { FillInTheBlankView } from './activities/FillInTheBlankView';
import { CultureCornerCard } from './activities/CultureCornerCard';
import { QuizViewWrapper } from './activities/QuizViewWrapper';


interface LessonDetailViewProps {
  lesson: Lesson;
  destinationLanguage: string;
  onComplete: (lessonId: number) => void;
  onBack: () => void;
  audioCache: Map<string, string>;
  setAudioCache: React.Dispatch<React.SetStateAction<Map<string, string>>>;
}

export const LessonDetailView: React.FC<LessonDetailViewProps> = ({ lesson, destinationLanguage, onComplete, onBack, audioCache, setAudioCache }) => {
  const [speakingPhrase, setSpeakingPhrase] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const langCode = getLanguageCode(destinationLanguage); // This is still used by Web Speech API for phrase detection if implemented, but not for Gemini TTS

  const playAudioFromBase64 = async (base64Audio: string) => {
    if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const audioContext = audioContextRef.current;

    const audioData = decode(base64Audio);
    const audioBuffer = await decodeAudioData(audioData, audioContext, 24000, 1);
    
    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    source.onended = () => {
      setSpeakingPhrase(null);
      audioSourceRef.current = null;
    };
    source.start(0);
    audioSourceRef.current = source;
  };


  const speak = async (text: string) => {
    if (speakingPhrase) {
        if (audioSourceRef.current) {
            audioSourceRef.current.stop();
            audioSourceRef.current = null;
        }
        setSpeakingPhrase(null);
        if (speakingPhrase === text) {
            return; 
        }
    }
    
    setSpeakingPhrase(text);
    setAudioError(null);

    try {
      if (audioCache.has(text)) {
        const cachedAudio = audioCache.get(text)!;
        await playAudioFromBase64(cachedAudio);
      } else {
        const base64Audio = await generateSpeech(text, destinationLanguage); // Pass destinationLanguage
        setAudioCache(prevCache => new Map(prevCache).set(text, base64Audio));
        await playAudioFromBase64(base64Audio);
      }
    } catch (error) {
      console.error("Audio playback failed:", error);
      setSpeakingPhrase(null);
      setAudioError("Sorry, we couldn't play the audio. Please try again.");
    }
  };

  const lastActivityIndex = lesson.activities.length - 1;
  const isQuizLastActivity = lesson.activities[lastActivityIndex]?.type === 'QUIZ';

  const renderActivity = (activity: Activity, index: number) => {
    switch (activity.type) {
        case 'PHRASE_GROUP':
            return <PhraseGroupCard key={index} group={activity.data} speak={(p) => speak(p.phrase)} speakingPhrase={speakingPhrase} audioError={audioError} defaultOpen={index === 0} />;
        case 'CONVERSATION_PRACTICE':
            return <ConversationPracticeView key={index} activity={activity.data} speak={speak} speakingPhrase={speakingPhrase} />;
        case 'FILL_IN_THE_BLANK':
            return <FillInTheBlankView key={index} activity={activity.data} />;
        case 'CULTURE_CORNER':
            return <CultureCornerCard key={index} title={activity.data.title} tip={activity.data.tip} />;
        case 'QUIZ':
             const isLast = index === lastActivityIndex;
            return (
                <QuizViewWrapper 
                    key={index}
                    questions={activity.data.questions}
                    isLastActivityInLesson={isLast}
                    onCompleteLesson={() => onComplete(lesson.id)}
                />
            )
        default:
            return null;
    }
  }


  return (
    <div className="animate-slide-in">
      <button onClick={onBack} className="flex items-center gap-2 text-teal-600 dark:text-teal-400 hover:underline mb-6 font-semibold">
        <ArrowLeftIcon className="w-5 h-5" />
        Back to Lesson Plan
      </button>

      <header className="mb-8 text-center">
        <div className="text-6xl mb-2">{lesson.icon}</div>
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white">{lesson.title}</h2>
      </header>

      <div className="space-y-6">
        {lesson.activities.map(renderActivity)}
      </div>
      
      {!isQuizLastActivity && (
        <div className="text-center mt-10">
            <button
                onClick={() => onComplete(lesson.id)}
                className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-300 dark:focus:ring-teal-800 transition-transform duration-200 transform hover:scale-105"
            >
                <CheckCircleIcon className="w-6 h-6" />
                Mark Lesson as Complete
            </button>
        </div>
      )}

    </div>
  );
};