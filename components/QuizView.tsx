import React, { useState } from 'react';
import type { QuizQuestion } from '../types';

interface QuizViewProps {
  questions: QuizQuestion[];
  onQuizComplete: () => void;
  isLastActivityInLesson: boolean;
}

export const QuizView: React.FC<QuizViewProps> = ({ questions, onQuizComplete, isLastActivityInLesson }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);

  const currentQuestion = questions[currentQuestionIndex];
  const isQuizFinished = currentQuestionIndex >= questions.length;

  const handleAnswerClick = (option: string) => {
    if (isAnswered) return;
    setSelectedAnswer(option);
    setIsAnswered(true);
    if (option === currentQuestion.correctAnswer) {
      setScore(s => s + 1);
    }
  };

  const handleNextClick = () => {
    setIsAnswered(false);
    setSelectedAnswer(null);
    setCurrentQuestionIndex(i => i + 1);
  };

  const getButtonClass = (option: string) => {
    if (!isAnswered) {
      return 'bg-slate-100 dark:bg-slate-700 hover:bg-teal-100 dark:hover:bg-teal-800/60';
    }
    if (option === currentQuestion.correctAnswer) {
      return 'bg-green-200 dark:bg-green-800 border-green-500';
    }
    if (option === selectedAnswer) {
      return 'bg-red-200 dark:bg-red-800 border-red-500';
    }
    return 'bg-slate-100 dark:bg-slate-700 opacity-60';
  };

  if (isQuizFinished) {
    return (
      <div className="text-center p-8 bg-slate-100 dark:bg-slate-800 rounded-lg animate-fade-in">
        <h3 className="text-2xl font-bold mb-2">Quiz Complete!</h3>
        <p className="text-lg mb-6">You scored {score} out of {questions.length}</p>
        <button
          onClick={onQuizComplete}
          className="px-8 py-3 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-300 dark:focus:ring-teal-800 transition-transform duration-200 transform hover:scale-105"
        >
          {isLastActivityInLesson ? 'Complete Lesson' : 'Finish Quiz'}
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
      <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">
        Question {currentQuestionIndex + 1} of {questions.length}
      </p>
      <h3 className="text-xl font-bold mb-6 text-slate-800 dark:text-slate-200">{currentQuestion.question}</h3>
      <div className="space-y-3">
        {currentQuestion.options.map((option) => (
          <button
            key={option}
            onClick={() => handleAnswerClick(option)}
            disabled={isAnswered}
            className={`w-full p-4 rounded-lg text-left font-semibold transition-colors duration-200 border-2 border-transparent ${getButtonClass(option)}`}
          >
            {option}
          </button>
        ))}
      </div>
      {isAnswered && (
        <div className="mt-6 text-center animate-fade-in">
          <button
            onClick={handleNextClick}
            className="px-8 py-3 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-300 dark:focus:ring-teal-800 transition-transform duration-200 transform hover:scale-105"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};