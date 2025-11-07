import React, { useState } from 'react';
import type { Phrase, PhraseGroup } from '../../types';
import { VolumeUpIcon } from '../icons';

const PhraseCard: React.FC<{ phrase: Phrase; onSpeak: () => void; isSpeaking: boolean; }> = ({ phrase, onSpeak, isSpeaking }) => {
  return (
    <div className="p-4 bg-white dark:bg-slate-700/50 rounded-lg flex items-center justify-between shadow-xs">
      <div>
        <p className="font-bold text-lg text-teal-800 dark:text-teal-300">{phrase.phrase}</p>
        <p className="text-slate-600 dark:text-slate-400">{phrase.translation}</p>
        <p className="text-sm text-slate-500 italic">{phrase.phonetics}</p>
      </div>
      <button 
        onClick={onSpeak} 
        className={`p-3 rounded-full transition-colors flex-shrink-0 ml-2 ${isSpeaking ? 'bg-teal-500 text-white animate-pulse' : 'bg-slate-200 dark:bg-slate-600 hover:bg-teal-100 dark:hover:bg-teal-800 text-slate-600 dark:text-slate-300'}`}
        aria-label={`Listen to phrase: ${phrase.translation}`}
        >
        <VolumeUpIcon className="w-6 h-6" />
      </button>
    </div>
  );
}

export const PhraseGroupCard: React.FC<{
  group: PhraseGroup;
  speak: (phrase: Phrase) => void;
  speakingPhrase: string | null;
  audioError: string | null;
  defaultOpen?: boolean;
}> = ({ group, speak, speakingPhrase, audioError, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-slate-100 dark:bg-slate-800 rounded-lg shadow-sm overflow-hidden transition-all duration-300">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 text-left font-bold text-lg text-slate-800 dark:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-700/50"
        aria-expanded={isOpen}
      >
        <span>{group.title}</span>
        <svg
          className={`w-6 h-6 transition-transform duration-300 ease-in-out ${isOpen ? 'rotate-180' : ''}`}
          xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>
      <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
        <div className="overflow-hidden">
            <div className="px-4 pb-4 pt-0 space-y-3">
            {audioError && (
                <div className="mt-2 text-sm text-red-600 dark:text-red-400 p-2 bg-red-50 dark:bg-red-900/30 rounded-md">
                    {audioError}
                </div>
            )}
            {group.phrases.map((p, index) => (
                <PhraseCard 
                    key={index} 
                    phrase={p} 
                    onSpeak={() => speak(p)}
                    isSpeaking={speakingPhrase === p.phrase}
                />
            ))}
            </div>
        </div>
      </div>
    </div>
  );
};