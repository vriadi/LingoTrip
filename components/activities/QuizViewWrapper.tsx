import React, { useState } from 'react';
import { QuizView } from '../QuizView';
import type { QuizQuestion } from '../../types';

interface QuizViewWrapperProps {
    questions: QuizQuestion[];
    isLastActivityInLesson: boolean;
    onCompleteLesson: () => void;
}

export const QuizViewWrapper: React.FC<QuizViewWrapperProps> = ({ questions, isLastActivityInLesson, onCompleteLesson }) => {
    const [isQuizDone, setIsQuizDone] = useState(false);

    const handleQuizComplete = () => {
        setIsQuizDone(true);
        if (isLastActivityInLesson) {
            onCompleteLesson();
        }
    }

    return (
        <div className="p-4 sm:p-6 bg-slate-100 dark:bg-slate-800 rounded-lg shadow-sm">
            <h3 className="text-xl font-bold mb-4 text-slate-800 dark:text-slate-200">Knowledge Check</h3>
            <QuizView 
                questions={questions} 
                onQuizComplete={handleQuizComplete}
                isLastActivityInLesson={isLastActivityInLesson}
            />
        </div>
    )
}
