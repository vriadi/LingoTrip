import React, { useState, useCallback, useEffect } from 'react';
import { LoadingSpinner } from './components/LoadingSpinner';
import { LessonPlanView } from './components/LessonPlanView';
import { ItineraryChatView } from './components/ItineraryChatView';
import { generateLanguagePlan } from './services/geminiService';
import { getHistory, savePlan } from './services/historyService';
import type { LanguagePlan, PlanConfig } from './types';
import { LingoTripLogoIcon } from './components/icons';

const App: React.FC = () => {
  const [view, setView] = useState<'chat' | 'loading' | 'plan'>('chat');
  const [error, setError] = useState<string | null>(null);
  const [languagePlan, setLanguagePlan] = useState<LanguagePlan | null>(null);
  const [loadingConfig, setLoadingConfig] = useState<PlanConfig | null>(null);
  const [history, setHistory] = useState<LanguagePlan[]>([]);

  useEffect(() => {
    setHistory(getHistory());
  }, []);
  

  const handlePlanGenerated = useCallback(async (config: PlanConfig) => {
    setView('loading');
    setLoadingConfig(config);
    setError(null);
    try {
      const plan = await generateLanguagePlan(config);
      setLanguagePlan(plan);
      savePlan(plan);
      setHistory(getHistory());
      setView('plan');
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.');
      setView('chat'); // Go back to chat on error
    } finally {
      setLoadingConfig(null);
    }
  }, []);

  const handleLoadPlan = (plan: LanguagePlan) => {
    setLanguagePlan(plan);
    setView('plan');
    setError(null);
  };


  const handleBackToChat = () => {
    setView('chat');
    setLanguagePlan(null);
    setError(null);
  };

  const renderContent = () => {
    switch (view) {
      case 'loading':
        return <LoadingSpinner config={loadingConfig} />;
      case 'plan':
        if (languagePlan) {
          return <LessonPlanView plan={languagePlan} onBack={handleBackToChat} />;
        }
        setView('chat');
        return null;
      case 'chat':
      default:
        return <ItineraryChatView onPlanGenerated={handlePlanGenerated} error={error} history={history} onLoadPlan={handleLoadPlan} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="flex items-center justify-center space-x-3 mb-8">
          <LingoTripLogoIcon className="w-10 h-10 text-teal-500" />
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
            LingoTrip
          </h1>
        </header>
        <main className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 sm:p-8">
          {renderContent()}
        </main>
        <footer className="text-center mt-8 text-sm text-slate-500 dark:text-slate-400">
          <p>Speak the trip, not just the language. Your Pocket Language Navigator.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;