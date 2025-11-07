import React, { useState, useEffect } from 'react';
import type { LanguagePlan, Lesson } from '../types';
import { LessonDetailView } from './LessonDetailView';
import { ArrowLeftIcon, CheckCircleIcon } from './icons';

interface LessonPlanViewProps {
  plan: LanguagePlan;
  onBack: () => void;
}

export const LessonPlanView: React.FC<LessonPlanViewProps> = ({ plan, onBack }) => {
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [completedLessons, setCompletedLessons] = useState<Set<number>>(new Set());
  const [audioCache, setAudioCache] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    // Log the plan object to inspect groundingMetadata when it reaches the UI
    console.log('LessonPlanView received plan:', plan);
  }, [plan]);

  const handleLessonClick = (lesson: Lesson) => {
    setSelectedLesson(lesson);
  };

  const handleLessonComplete = (lessonId: number) => {
    setCompletedLessons(prev => new Set(prev).add(lessonId));
    setSelectedLesson(null);
  };

  const handleBackToPlan = () => {
    setSelectedLesson(null);
  };
  
  const progress = plan.lessons.length > 0 ? Math.round((completedLessons.size / plan.lessons.length) * 100) : 0;

  // Find the next lesson to highlight for the user
  const nextLessonId = plan.lessons
    .map(l => l.id)
    .sort((a, b) => a - b)
    .find(id => !completedLessons.has(id));

  if (selectedLesson) {
    return (
      <LessonDetailView
        lesson={selectedLesson}
        onComplete={handleLessonComplete}
        onBack={handleBackToPlan}
        destinationLanguage={plan.destinationLanguage}
        audioCache={audioCache}
        setAudioCache={setAudioCache}
      />
    );
  }

  return (
    <div className="animate-fade-in">
      <button onClick={onBack} className="flex items-center gap-2 text-teal-600 dark:text-teal-400 hover:underline mb-6 font-semibold">
        <ArrowLeftIcon className="w-5 h-5" />
        Start a New Chat
      </button>

      <div className="relative h-56 sm:h-64 rounded-xl overflow-hidden mb-8 shadow-lg">
        <img 
          src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=800&h=400&fit=crop" 
          alt="Scenic travel destination"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
        <h2 className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 text-3xl sm:text-4xl font-extrabold text-white">
          {plan.planTitle}
        </h2>
      </div>

      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-2">Your Progress</h3>
        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-4">
          <div 
            className="bg-teal-500 h-4 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <p className="text-right mt-1 text-sm font-medium text-slate-600 dark:text-slate-400">{progress}% Complete</p>
      </div>

      <div className="space-y-4">
        {plan.lessons.map((lesson) => {
          const isCompleted = completedLessons.has(lesson.id);
          const isNext = lesson.id === nextLessonId;

          return (
            <button
              key={lesson.id}
              onClick={() => handleLessonClick(lesson)}
              className={`w-full flex items-center p-4 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 text-left ${
                isNext ? 'bg-teal-50 dark:bg-teal-900/40 ring-2 ring-teal-500' : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
              } ${isCompleted ? 'opacity-60 hover:opacity-100' : ''}`}
              aria-current={isNext ? 'step' : 'false'}
            >
              <div className="text-3xl mr-4">{lesson.icon}</div>
              <div className="flex-grow">
                <p className={`font-semibold text-lg ${isNext ? 'text-teal-800 dark:text-teal-200' : 'text-slate-800 dark:text-slate-200'}`}>{lesson.title}</p>
                 {isNext && <p className="text-sm font-semibold text-teal-600 dark:text-teal-400">Next Up</p>}
              </div>
              {isCompleted && (
                <CheckCircleIcon className="w-8 h-8 text-green-500 flex-shrink-0" />
              )}
            </button>
          )
        })}
      </div>

      {plan.suggestiveLearning && progress === 100 && (
        <SuggestiveLearningCard suggestion={plan.suggestiveLearning} />
      )}

      {plan.groundingMetadata && ( // Render if groundingMetadata exists, even if documentCount is 0
        <GroundingDetailsCard metadata={plan.groundingMetadata} />
      )}
    </div>
  );
};

const SuggestiveLearningCard: React.FC<{ suggestion: NonNullable<LanguagePlan['suggestiveLearning']> }> = ({ suggestion }) => {
    return (
        <div className="mt-12 p-6 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-xl text-white shadow-xl animate-fade-in">
            <h3 className="text-2xl font-bold mb-2">Ready for a New Challenge?</h3>
            <p className="mb-4">{suggestion.reason}</p>
            <button className="bg-white text-teal-600 font-bold py-2 px-4 rounded-lg hover:bg-slate-100 transition-colors">
                Learn {suggestion.language}
            </button>
        </div>
    );
};

const GroundingDetailsCard: React.FC<{ metadata: NonNullable<LanguagePlan['groundingMetadata']> }> = ({ metadata }) => {
  return (
    <div className="mt-12 p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-lg animate-fade-in">
      <h3 className="text-xl font-bold mb-3 text-slate-800 dark:text-slate-200">
        Powered by Google Search
      </h3>
      {metadata.documentCount > 0 ? (
        <>
          <p className="mb-3 text-slate-700 dark:text-slate-300">
            Retrieved {metadata.documentCount} document{metadata.documentCount !== 1 ? 's' : ''} from the web:
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm text-slate-600 dark:text-slate-400">
            {metadata.urls.map((link, index) => (
              <li key={index}>
                <a 
                  href={link.uri} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-teal-600 dark:text-teal-400 hover:underline"
                  aria-label={`Source: ${link.title || link.uri}`}
                >
                  {link.title || link.uri}
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mb-3 text-slate-700 dark:text-slate-300">
          No documents were retrieved from Google Search for this plan.
        </p>
      )}
    </div>
  );
};