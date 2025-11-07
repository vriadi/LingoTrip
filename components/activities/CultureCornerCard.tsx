import React from 'react';
import { LightbulbIcon } from '../icons';

export const CultureCornerCard: React.FC<{ title: string; tip: string; }> = ({ title, tip }) => {
    return (
        <div className="p-5 bg-amber-50 dark:bg-amber-900/40 border-l-4 border-amber-400 rounded-r-lg shadow-sm">
            <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                    <LightbulbIcon className="w-8 h-8 text-amber-500"/>
                </div>
                <div>
                    <h4 className="text-lg font-bold text-amber-800 dark:text-amber-300">{title}</h4>
                    <p className="mt-1 text-slate-700 dark:text-slate-300">{tip}</p>
                </div>
            </div>
        </div>
    );
};
