

import React, { useState, useEffect } from 'react';
import type { PlanConfig } from '../types';

const defaultMessages = [
  "Analyzing your itinerary...",
  "Mapping activities to language contexts...",
  "Consulting with linguistic experts (our AI)...",
  "Crafting personalized phrases...",
  "Brewing your cultural corner tips...",
  "Designing your knowledge checks...",
  "Almost there! Your adventure awaits..."
];

interface LoadingSpinnerProps {
  config: PlanConfig | null;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ config }) => {
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState(defaultMessages[0]);

  useEffect(() => {
    if (!config) {
      // Fallback to cycling messages if config is not available
      const interval = setInterval(() => {
        setMessage(prevMessage => {
          const currentIndex = defaultMessages.indexOf(prevMessage);
          const nextIndex = (currentIndex + 1) % defaultMessages.length;
          return defaultMessages[nextIndex];
        });
      }, 2500);
      return () => clearInterval(interval);
    }

    const { duration, unit } = config.timeframe;
    let totalLessons = 1; // Default to 1 lesson
    let lessonType = "lesson plan"; // Default for Hour
    
    if (unit === 'Hour') {
      totalLessons = 1;
      lessonType = "lesson plan";
    } else if (unit === 'Day') {
      totalLessons = duration;
      lessonType = "daily lesson plan";
    } else if (unit === 'Week') {
      totalLessons = duration * 7;
      lessonType = "daily lesson plan";
    } else if (unit === 'Month') {
      totalLessons = duration * 30; // Approximation
      lessonType = "daily lesson plan";
    }

    totalLessons = Math.max(1, totalLessons); // Ensure at least 1 lesson

    setMessage('Preparing your lessons...');
    setProgress(5); // Initial small progress

    let currentLesson = 0;
    // Aim for a total generation time of ~15 seconds, distributed per lesson
    const baseIntervalTime = 5000;
    const intervalTimePerLesson = Math.max(500, baseIntervalTime / totalLessons);

    // Initial message visible for a short duration before progress starts
    const initialDelay = 1000; // 1 seconds for "Preparing..."

    const timer = setTimeout(() => {
      const interval = setInterval(() => {
        currentLesson++;
        if (currentLesson > totalLessons) {
          clearInterval(interval);
          setMessage(`Finalizing your lessons...`);
          setProgress(100);
          return;
        }
        
        const newProgress = Math.round(((currentLesson / totalLessons) * 90) + 5); // Progress from 5% to 95%
        setProgress(newProgress);
        if (totalLessons === 1) {
          setMessage(`Generating your ${lessonType}...`);
        } else {
          setMessage(`Generating ${lessonType} ${currentLesson} of ${totalLessons}...`);
        }
      }, intervalTimePerLesson);
      return () => clearInterval(interval); // Clear interval when component unmounts
    }, initialDelay);

    return () => clearTimeout(timer); // Clear initial delay timeout on unmount
  }, [config]);

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center space-y-6">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-teal-500"></div>
      <p className="mt-6 text-lg font-semibold text-slate-700 dark:text-slate-300 transition-opacity duration-500">
        {message}
      </p>
      <div className="w-full max-w-sm bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
          <div 
            className="h-full bg-teal-500 rounded-full transition-all duration-500 ease-linear"
            style={{ width: `${progress}%` }}
          ></div>
      </div>
    </div>
  );
};