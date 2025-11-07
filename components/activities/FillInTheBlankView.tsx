import React, { useState } from 'react';
import type { FillInTheBlankActivity } from '../../types';

export const FillInTheBlankView: React.FC<{ activity: FillInTheBlankActivity['data'] }> = ({ activity }) => {
    const { question, options, correctAnswer, explanation } = activity;
    const [selected, setSelected] = useState<string | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);
    
    const parts = question.split('___');

    const handleAnswer = (option: string) => {
        if (isAnswered) return;
        setSelected(option);
        setIsAnswered(true);
    };

    const getButtonClass = (option: string) => {
        if (!isAnswered) return 'bg-white dark:bg-slate-700/50 hover:bg-teal-100 dark:hover:bg-teal-800/50';
        if (option === correctAnswer) return 'bg-green-200 dark:bg-green-800 border-green-500';
        if (option === selected) return 'bg-red-200 dark:bg-red-800 border-red-500';
        return 'bg-white dark:bg-slate-700/50 opacity-60';
    };

    return (
        <div className="p-4 sm:p-6 bg-slate-100 dark:bg-slate-800 rounded-lg shadow-sm">
            <h3 className="text-xl font-bold mb-4 text-slate-800 dark:text-slate-200">Fill in the Blank</h3>
            <div className="text-lg font-medium bg-white dark:bg-slate-700/50 p-4 rounded-md mb-4 text-center">
                <span>{parts[0]}</span>
                <span className="font-bold text-teal-600 dark:text-teal-400 inline-block bg-slate-200 dark:bg-slate-600 px-3 py-1 rounded-md mx-2 min-w-[80px] text-center">
                    {isAnswered ? correctAnswer : '...'}
                </span>
                <span>{parts[1]}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {options.map(option => (
                    <button
                        key={option}
                        onClick={() => handleAnswer(option)}
                        disabled={isAnswered}
                        className={`p-3 rounded-lg font-semibold transition-colors duration-200 border-2 border-transparent ${getButtonClass(option)}`}
                    >
                        {option}
                    </button>
                ))}
            </div>
            {isAnswered && (
                <div className="mt-4 p-3 bg-teal-50 dark:bg-teal-900/50 border-l-4 border-teal-500 rounded-r-lg animate-fade-in">
                    <p className="font-bold text-teal-800 dark:text-teal-300">Explanation</p>
                    <p className="text-slate-700 dark:text-slate-300">{explanation}</p>
                </div>
            )}
        </div>
    );
};