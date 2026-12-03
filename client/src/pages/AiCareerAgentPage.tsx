import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Send, Loader2, Sparkles } from 'lucide-react';
import { api } from '../api';
import { useStudent } from '../context/StudentContext';
import type { ChatMessage } from '../types';

const QUICK_PROMPTS = [
  'What should I learn next based on my roadmap?',
  'Suggest weekly learning goals for me.',
  'Which Career Try-Out Lab challenge should I try?',
  'Give me a beginner project idea for my career.',
];

export function AiCareerAgentPage() {
  const { studentId, data } = useStudent();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!studentId) return;
    api.getChatHistory(studentId).then((res) => setMessages(res.messages));
  }, [studentId]);

  if (!studentId) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-purple-100 text-center max-w-lg mx-auto mt-12">
        <Bot className="w-10 h-10 text-[#6D28D9] mx-auto mb-3" />
        <h2 className="text-xl font-bold mb-2">Meet Your AI Career Agent</h2>
        <p className="text-slate-600 mb-4">Complete onboarding so the AI Agent knows your profile and goals.</p>
        <button
          onClick={() => navigate('/onboarding')}
          className="px-6 py-2.5 rounded-xl gradient-accent text-white font-semibold cursor-pointer"
        >
          Go to Onboarding
        </button>
      </div>
    );
  }

  const handleSend = async (textToSend?: string) => {
    const msg = (textToSend ?? input).trim();
    if (!msg || sending) return;

    const tempUser: ChatMessage = { id: `temp-${Date.now()}`, role: 'user', content: msg };
    setMessages((prev) => [...prev, tempUser]);
    if (!textToSend) setInput('');
    setSending(true);

    try {
      const reply = await api.sendChatMessage(studentId, msg);
      setMessages((prev) => [...prev, reply]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-purple-100 flex items-center justify-between bg-[#F8F7FC]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl gradient-accent text-white flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-[#0F172A]">AI Career Agent</h1>
            <p className="text-xs text-slate-500">
              Context: {data?.student.selected_career || 'Exploring Careers'} • {data?.student.education_level}
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-8 max-w-md mx-auto">
            <Sparkles className="w-8 h-8 text-[#6D28D9] mx-auto mb-2" />
            <h3 className="font-bold text-[#0F172A]">Ask me anything about your career!</h3>
            <p className="text-xs text-slate-500 mt-1 mb-5">
              I remember your profile, selected career, roadmap progress, and Try-Out Lab reports.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  onClick={() => handleSend(q)}
                  className="px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#6D28D9] text-xs font-semibold transition cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                m.role === 'user'
                  ? 'gradient-accent text-white'
                  : 'bg-[#F8F7FC] border border-purple-100 text-[#0F172A]'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}

        {sending && (
          <div className="flex justify-start">
            <div className="bg-[#F8F7FC] border border-purple-100 rounded-2xl px-4 py-3 text-sm text-slate-500 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#6D28D9]" />
              Thinking with your career context...
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-4 border-t border-purple-100 flex gap-3 bg-white"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about next steps, skills, or career advice..."
          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#6D28D9] text-sm"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="px-5 py-2.5 rounded-xl gradient-accent text-white font-semibold text-sm flex items-center gap-2 disabled:opacity-50 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          Send
        </button>
      </form>
    </div>
  );
}
