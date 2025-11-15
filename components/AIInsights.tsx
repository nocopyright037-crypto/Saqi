
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { WeighmentRecord } from '../types';
import { SparklesIcon } from './icons/SparklesIcon';

interface AIInsightsProps {
    records: WeighmentRecord[]; // Should only be completed records
}

const AIInsights: React.FC<AIInsightsProps> = ({ records }) => {
    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleAskAI = async () => {
        if (!question.trim()) {
            setError('Please enter a question.');
            return;
        }
        if (records.length === 0) {
            setError("There are no completed records in the current report to analyze.");
            return;
        }

        setIsLoading(true);
        setError('');
        setAnswer('');

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            // Sanitize records for the prompt
            const recordsForPrompt = records.map(({ id, vehicleNumber, partyName, material, netWeight, date, scalingFee }) => 
                ({ id, vehicleNumber, partyName, material, netWeight, date, scalingFee }));

            const prompt = `You are a data analyst for a weighbridge application. Based on the following JSON data of weighment records, provide a concise and helpful answer to the user's question. Today's date is ${new Date().toISOString().split('T')[0]}.
            
            Data:
            ${JSON.stringify(recordsForPrompt, null, 2)}
            
            User Question: "${question}"
            
            Answer:`;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            setAnswer(response.text);

        } catch (err) {
            console.error(err);
            setError('Sorry, something went wrong while contacting the AI. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="mt-8 bg-white dark:bg-slate-900/50 dark:border dark:border-slate-800 p-4 sm:p-6 rounded-xl shadow-lg">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <SparklesIcon className="h-6 w-6 text-purple-500" />
                AI Insights
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Ask a question about the current completed records data.</p>
            <div className="mt-4 flex flex-col sm:flex-row gap-2">
                <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAskAI()}
                    placeholder="e.g., What is the total weight for vehicle ABC-123?"
                    className="w-full flex-grow px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200"
                    disabled={isLoading}
                />
                <button
                    onClick={handleAskAI}
                    disabled={isLoading}
                    className="flex items-center justify-center gap-2 bg-purple-600 text-white font-semibold py-2 px-4 rounded-lg shadow-sm hover:bg-purple-700 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-wait"
                >
                    {isLoading ? 'Thinking...' : 'Ask AI'}
                </button>
            </div>
            {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
            
            {isLoading && (
                <div className="mt-4 p-4 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800/50 animate-pulse">
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mt-2"></div>
                </div>
            )}
            
            {answer && !isLoading && (
                <div className="mt-4 p-4 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                    <p className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">{answer}</p>
                </div>
            )}
        </div>
    );
};

export default AIInsights;
