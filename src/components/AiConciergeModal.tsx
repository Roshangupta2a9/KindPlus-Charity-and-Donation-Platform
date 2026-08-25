import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  Bot,
  User,
  Sparkles,
  RefreshCw,
  HelpCircle,
  ShieldCheck,
} from 'lucide-react';
import { askAiConcierge } from '../services/api';
import { CampusLocation } from '../types';

interface AiConciergeModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCampus: CampusLocation;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export const AiConciergeModal: React.FC<AiConciergeModalProps> = ({
  isOpen,
  onClose,
  selectedCampus,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Namaste! I am your **CampusNest AI Concierge** powered by Gemini.

I can help you with:
- 🏠 Finding verified PGs & roommates in **${selectedCampus}**
- 📜 Checking rental contracts for hidden lock-in clauses & sub-meter electricity rates
- 🍱 Recommending student tiffin plans & calorie-friendly mess diets
- 🧺 Doorstep laundry scheduling & monthly student budget management.

What are you looking for today?`,
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (!isOpen) return null;

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputPrompt;
    if (!query.trim() || isLoading) return;

    const userMsg: Message = { role: 'user', content: query };
    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const response = await askAiConcierge(
        updatedHistory.map((m) => ({ role: m.role, content: m.content })),
        selectedCampus,
        12000
      );

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: response.reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, I hit a temporary hitch connecting to the Gemini server. Please ask again!',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const samplePrompts = [
    `Best budget PG under ₹10k in ${selectedCampus}?`,
    `What are typical sub-meter electricity charges in Delhi PGs?`,
    `How to split a 2BHK flat rent fairly with a college roommate?`,
    `High-protein gym tiffin diet plan for ₹1,200/week?`,
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col h-[620px] max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-emerald-950/90 via-slate-900 to-teal-950/90 border-b border-slate-800 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
              <Bot className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base font-['Outfit'] text-white">Campus AI Concierge</h3>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30 font-mono">
                  Gemini 2.5 Flash
                </span>
              </div>
              <p className="text-xs text-slate-400">24/7 Smart Student Assistant for {selectedCampus}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Messages Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-950/80">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-3 text-xs leading-relaxed ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-lg bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 flex items-center justify-center shrink-0 shadow-xs mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] p-3.5 rounded-2xl shadow-md ${
                  msg.role === 'user'
                    ? 'bg-emerald-600 text-white rounded-br-xs'
                    : 'bg-slate-900 text-slate-200 border border-slate-800 rounded-bl-xs'
                }`}
              >
                <div className="whitespace-pre-line prose-xs text-xs">{msg.content}</div>
              </div>

              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-lg bg-slate-800 text-white flex items-center justify-center shrink-0 shadow-xs mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-slate-900/90 p-3 rounded-xl border border-slate-800 w-fit">
              <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
              <span>Campus AI is thinking...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Preset Prompt Suggestions */}
        <div className="p-2.5 bg-slate-900 border-t border-slate-800 overflow-x-auto flex gap-2 scrollbar-none">
          {samplePrompts.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(p)}
              className="px-3 py-1.5 rounded-lg bg-slate-950/80 hover:bg-emerald-950/50 hover:text-emerald-300 hover:border-emerald-500/40 text-slate-400 text-[11px] font-medium whitespace-nowrap transition-colors border border-slate-800"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2">
          <input
            type="text"
            placeholder="Ask anything about hostels, roommates, contracts, tiffins..."
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            className="flex-1 px-4 py-2.5 text-xs bg-slate-950/90 text-white placeholder-slate-500 rounded-xl border border-slate-700 focus:border-emerald-500 outline-none transition-all"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputPrompt.trim() || isLoading}
            className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 disabled:opacity-40 text-slate-950 font-bold shadow-md shadow-emerald-500/20 transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
