import React from 'react';
import type { ConversationPracticeActivity } from '../../types';
import { VolumeUpIcon } from '../icons';

export const ConversationPracticeView: React.FC<{ activity: ConversationPracticeActivity['data'], speak: (text: string) => void, speakingPhrase: string | null }> = ({ activity, speak, speakingPhrase }) => {
    return (
        <div className="p-4 sm:p-6 bg-slate-100 dark:bg-slate-800 rounded-lg shadow-sm">
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">{activity.title}</h3>
            <p className="text-sm italic text-slate-500 dark:text-slate-400 mb-4">{activity.scenario}</p>
            <div className="space-y-4">
                {activity.dialogue.map((line, index) => (
                    <div key={index} className="flex items-start gap-3">
                        <div className="font-bold text-slate-600 dark:text-slate-300 w-20 flex-shrink-0">{line.speaker}:</div>
                        <div className="flex-grow">
                            <p className="font-semibold text-slate-800 dark:text-slate-200">{line.line}</p>
                            <p className="text-sm text-slate-500">{line.translation}</p>
                        </div>
                        <button 
                            onClick={() => speak(line.line)} 
                            className={`p-2 rounded-full transition-colors flex-shrink-0 ${speakingPhrase === line.line ? 'bg-teal-500 text-white' : 'bg-slate-200 dark:bg-slate-600 hover:bg-teal-100 text-slate-500 dark:text-slate-300'}`}
                            aria-label={`Listen to ${line.speaker}'s line`}
                        >
                            <VolumeUpIcon className="w-5 h-5" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};