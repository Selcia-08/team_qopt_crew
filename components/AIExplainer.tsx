
import React, { useState, useEffect } from 'react';
import { Sparkles, Loader2, Info, ChevronRight } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface AIExplainerProps {
  context: string;
  triggerLabel?: string;
  variant?: 'inline' | 'card';
}

const AIExplainer: React.FC<AIExplainerProps> = ({ context, triggerLabel = "Explain Logic", variant = 'inline' }) => {
  const [explanation, setExplanation] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const fetchExplanation = async () => {
    if (explanation) {
      setIsOpen(!isOpen);
      return;
    }
    
    setIsLoading(true);
    setIsOpen(true);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Explain the following deterministic logistics logic/data to a human operator in a concise, professional tone (max 2 sentences). Context: ${context}`,
        config: {
          systemInstruction: "You are a logistics logic translator. Your job is to explain why a deterministic, math-based engine made a specific choice. Do not invent data. Focus on weights, constraints, and logic steps.",
          temperature: 0.2,
        },
      });

      setExplanation(response.text || 'Unable to generate explanation.');
    } catch (error) {
      setExplanation('Logic Interpretation Service temporarily unavailable.');
    } finally {
      setIsLoading(false);
    }
  };

  if (variant === 'card') {
    return (
      <div className="bg-gradient-to-br from-violet-50 to-indigo-50 border border-indigo-100 rounded-3xl p-6 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 text-indigo-200 group-hover:text-indigo-400 transition-colors">
          <Sparkles size={40} />
        </div>
        <div className="relative z-10">
          <h4 className="flex items-center gap-2 font-black text-indigo-900 text-xs uppercase tracking-widest mb-3">
            <Sparkles size={14} className="text-indigo-500" /> AI Logic Interpretation
          </h4>
          <button 
            onClick={fetchExplanation}
            disabled={isLoading}
            className="text-indigo-600 font-bold text-sm flex items-center gap-2 hover:gap-3 transition-all"
          >
            {isLoading ? <Loader2 size={14} className="animate-spin" /> : <span>{triggerLabel}</span>}
            <ChevronRight size={14} />
          </button>
          {isOpen && explanation && (
            <p className="mt-4 text-xs font-medium text-indigo-800 leading-relaxed animate-in fade-in slide-in-from-top-2">
              {explanation}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="inline-block">
      <button 
        onClick={fetchExplanation}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-all border border-indigo-100"
      >
        <Sparkles size={12} />
        <span className="text-[10px] font-black uppercase tracking-wider">
          {isLoading ? 'Processing...' : triggerLabel}
        </span>
      </button>
      {isOpen && explanation && !isLoading && (
        <div className="mt-3 p-4 bg-white border-2 border-indigo-100 rounded-2xl shadow-xl animate-in zoom-in-95 duration-200">
           <div className="flex gap-3">
             <div className="mt-1 text-indigo-500"><Info size={14} /></div>
             <p className="text-[11px] font-medium text-slate-600 leading-relaxed italic">
               <span className="font-black text-indigo-600 uppercase text-[9px] block mb-1">Logic Rationale:</span>
               {explanation}
             </p>
           </div>
        </div>
      )}
    </div>
  );
};

export default AIExplainer;
