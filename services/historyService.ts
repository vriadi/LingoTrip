import type { LanguagePlan } from '../types';

const HISTORY_KEY = 'lingoTripHistory';
const MAX_HISTORY_ITEMS = 5; // Keep the list from getting too long


export const getHistory = (): LanguagePlan[] => {
  try {
    const historyJson = localStorage.getItem(HISTORY_KEY);
    if (!historyJson) {
      return [];
    }
    const history = JSON.parse(historyJson) as LanguagePlan[];
    // Sort by date, newest first
    return history.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.error('Failed to parse history from localStorage', error);
    return [];
  }
};

/**
 * Saves a new language plan to localStorage, keeping the list trimmed.
 * @param plan The new LanguagePlan to save.
 */
export const savePlan = (plan: LanguagePlan): void => {
  try {
    const currentHistory = getHistory();
    // Add new plan to the top and slice to maintain max length
    const newHistory = [plan, ...currentHistory].slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
  } catch (error) {
    console.error('Failed to save plan to localStorage', error);
  }
};
