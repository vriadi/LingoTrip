

import React, { useState, useEffect, useRef } from 'react';
import type { Chat } from '@google/genai';
import { initializeChat } from '../services/geminiService';
import type { PlanConfig, ChatMessage, LanguagePlan } from '../types';

interface ItineraryChatViewProps {
  onPlanGenerated: (config: PlanConfig) => void;
  error: string | null;
  history: LanguagePlan[];
  onLoadPlan: (plan: LanguagePlan) => void;
}

// A simple component to render text with basic markdown (bold)
const ChatMessageRenderer: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return (
    <p className="whitespace-pre-wrap">
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        return part;
      })}
    </p>
  );
};

const HistoryListView: React.FC<{ history: LanguagePlan[], onLoadPlan: (plan: LanguagePlan) => void }> = ({ history, onLoadPlan }) => {
    if (history.length === 0) {
      return null;
    }
  
    return (
      <div className="p-4 pt-0">
        <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Your Learning History</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {history.map(plan => (
            <button
              key={plan.id}
              onClick={() => onLoadPlan(plan)}
              className="p-3 bg-slate-100 dark:bg-slate-800/70 rounded-lg text-left hover:bg-slate-200 dark:hover:bg-slate-700/70 transition-colors shadow-sm hover:shadow-md w-full"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{plan.countryFlagEmoji}</span>
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200 truncate">{plan.destinationCountry}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  };


export const ItineraryChatView: React.FC<ItineraryChatViewProps> = ({ onPlanGenerated, error, history, onLoadPlan }) => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const startChat = async () => {
      setIsLoading(true);
      const chatSession = initializeChat();
      setChat(chatSession);
      const initialResponse = await chatSession.sendMessage({ message: "Start" });
      setMessages([{ role: 'model', parts: [{ text: initialResponse.text }] }]);
      setIsLoading(false);
    };
    startChat();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  const processFinalMessage = (text: string) => {
    try {
      // The AI is instructed to return a JSON block. It might still be wrapped in markdown.
      const jsonStr = text.match(/```json\s*([\s\S]*?)\s*```/)?.[1] || text;
      const parsed = JSON.parse(jsonStr);
      if (parsed.type === 'plan_config' && parsed.data) {
        onPlanGenerated(parsed.data);
      } else {
        // Handle cases where the AI might respond with text instead of the final JSON
        setMessages(prev => [...prev, { role: 'model', parts: [{ text: "I seem to have run into an issue. Could you try summarizing your request again?" }] }]);
      }
    } catch (e) {
      console.error("Failed to parse final JSON from AI:", e);
      setMessages(prev => [...prev, { role: 'model', parts: [{ text: "Something went wrong on my end. Please try rephrasing your last message." }] }]);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isLoading || !chat) return;

    const userMessage: ChatMessage = { role: 'user', parts: [{ text: userInput }] };
    setMessages(prev => [...prev, userMessage, { role: 'model', parts: [{ text: '' }], isPending: true }]);
    setUserInput('');
    setIsLoading(true);

    try {
        const result = await chat.sendMessage({ message: userInput });
        const responseText = result.text;
        
        // Check if the response is the final JSON configuration
        if (responseText.includes('"type": "plan_config"')) {
            processFinalMessage(responseText);
        } else {
            setMessages(prev => {
                const updatedMessages = [...prev];
                const lastMessage = updatedMessages[updatedMessages.length - 1];
                if (lastMessage.role === 'model' && lastMessage.isPending) {
                    lastMessage.parts = [{ text: responseText }];
                    delete lastMessage.isPending;
                }
                return updatedMessages;
            });
        }
    } catch (err) {
        console.error(err);
        const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred.';
        setMessages(prev => {
            const updatedMessages = [...prev];
            const lastMessage = updatedMessages[updatedMessages.length - 1];
            if (lastMessage.role === 'model' && lastMessage.isPending) {
                lastMessage.parts = [{ text: `Sorry, I hit an error: ${errorMessage}` }];
                 delete lastMessage.isPending;
            }
            return updatedMessages;
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[70vh] max-h-[700px]">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`rounded-2xl p-3 max-w-sm md:max-w-md lg:max-w-lg ${msg.role === 'user' ? 'bg-teal-600 text-white rounded-br-none' : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-none'}`}>
              {msg.isPending ? (
                 <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"></div>
                 </div>
              ) : (
                <ChatMessageRenderer text={msg.parts[0].text} />
              )}
            </div>
          </div>
        ))}
         <div ref={messagesEndRef} />
      </div>
      
      {error && (
        <div className="m-4 bg-red-100 dark:bg-red-900/50 border-l-4 border-red-500 text-red-700 dark:text-red-300 p-4 rounded-r-lg" role="alert">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </div>
      )}

      <div className="flex-shrink-0 border-t border-slate-200 dark:border-slate-700">
        <form onSubmit={handleSubmit} className="flex items-center gap-3 p-4">
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Type your message here..."
            className="flex-1 p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-full focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition duration-150"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !userInput.trim()}
            className="w-12 h-12 bg-teal-600 text-white font-bold rounded-full hover:bg-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-300 dark:focus:ring-teal-800 transition-transform duration-200 transform hover:scale-110 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center"
            aria-label="Send message"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
            </svg>
          </button>
        </form>
        <HistoryListView history={history} onLoadPlan={onLoadPlan} />
      </div>
    </div>
  );
};