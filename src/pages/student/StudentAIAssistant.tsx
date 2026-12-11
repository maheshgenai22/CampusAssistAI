import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, Trash2, BookOpen, User } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';

interface SourceRef {
  type: string;
  id: number;
  title: string;
  meta: string;
}

interface ChatTurn {
  id: string | number;
  role: 'user' | 'assistant';
  content: string;
  sources?: SourceRef[];
  timestamp?: string;
}

const SUGGESTED_QUESTIONS = [
  'When is my next exam?',
  'Show my timetable.',
  'Give me Data Structures notes.',
  "What is today's schedule?",
  'Show the latest notice.',
  'When is the assignment submission?',
  'Explain this topic simply.',
];

export default function StudentAIAssistant() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const sp = user?.student_profile;

  useEffect(() => {
    apiRequest<{ history: Array<{ id: number; message: string; response: string; sources: SourceRef[]; created_at: string }> }>('/ai/history')
      .then((res) => {
        const turns: ChatTurn[] = [];
        for (const h of res.history) {
          turns.push({
            id: `u-${h.id}`,
            role: 'user',
            content: h.message,
            timestamp: h.created_at,
          });
          turns.push({
            id: `a-${h.id}`,
            role: 'assistant',
            content: h.response,
            sources: h.sources,
            timestamp: h.created_at,
          });
        }
        setMessages(turns);
      })
      .catch(() => {
        // Silent initial load fallback
      })
      .finally(() => setLoadingHistory(false));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async (textOverride?: string) => {
    const query = (textOverride ?? input).trim();
    if (!query || sending) return;

    const tempId = `temp-${Date.now()}`;
    setMessages((prev) => [...prev, { id: tempId, role: 'user', content: query }]);
    if (!textOverride) setInput('');
    setSending(true);

    try {
      const res = await apiRequest<{ success: boolean; answer: string; sources: SourceRef[] }>(
        '/ai/chat',
        {
          method: 'POST',
          body: JSON.stringify({ message: query }),
        }
      );

      setMessages((prev) => [
        ...prev,
        {
          id: `ans-${Date.now()}`,
          role: 'assistant',
          content: res.answer,
          sources: res.sources || [],
        },
      ]);
    } catch (err: any) {
      showToast(err?.message || 'Unable to get AI response.', 'error');
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            err?.message ||
            'Sorry, the CampusAI service could not complete that request right now.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleClearChat = async () => {
    try {
      await apiRequest('/ai/history', { method: 'DELETE' });
      setMessages([]);
      showToast('Chat history cleared.', 'info');
    } catch (err: any) {
      showToast(err?.message || 'Failed to clear chat history.', 'error');
    }
  };

  return (
    <DashboardShell
      portal="student"
      pageTitle="CampusAI Assistant"
      subtitle={
        sp
          ? `Grounded in ${sp.year} ${sp.branch} notices, study materials, exams & schedule`
          : 'Academic AI Assistant'
      }
      action={
        <button
          type="button"
          onClick={handleClearChat}
          disabled={messages.length === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 hover:border-slate-400 disabled:opacity-40 text-xs font-medium text-slate-700 bg-white transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Chat</span>
        </button>
      }
    >
      <div className="bg-white rounded-xl border border-slate-200 flex flex-col h-[calc(100vh-13.5rem)] min-h-[520px] overflow-hidden">
        {/* Suggested Prompts Bar */}
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center gap-2 overflow-x-auto">
          <span className="text-xs font-semibold text-slate-500 shrink-0 mr-1">Suggested:</span>
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              disabled={sending}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-700 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Messages Viewport */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {loadingHistory ? (
            <p className="text-sm text-slate-500 text-center py-8">Loading conversation...</p>
          ) : messages.length === 0 ? (
            <div className="max-w-lg mx-auto text-center py-12">
              <div className="w-12 h-12 rounded-xl bg-[#0B1221] text-sky-400 flex items-center justify-center mx-auto mb-4">
                <Bot className="w-6 h-6" />
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900 mb-2">
                Ask CampusAI anything about your semester
              </h2>
              <p className="text-sm text-slate-500 leading-relaxed">
                I have read-only access to your authorized notices, study notes, exam timetable, weekly classes, assignments, and campus events—and I can also explain academic concepts clearly.
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-lg bg-[#0B1221] text-sky-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-2xl rounded-xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-50 border border-slate-200 text-slate-800'
                  }`}
                >
                  <div className="whitespace-pre-line">{msg.content}</div>

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-200/80">
                      <p className="text-xs font-semibold text-slate-500 mb-1.5 flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Authorized College Sources</span>
                      </p>
                      <div className="space-y-1">
                        {msg.sources.map((src, idx) => (
                          <p key={`${src.type}-${src.id}-${idx}`} className="text-xs text-slate-600">
                            <span className="font-semibold text-blue-700">{src.type}:</span>{' '}
                            {src.title} <span className="text-slate-400">· {src.meta}</span>
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))
          )}

          {sending && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#0B1221] text-sky-400 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:300ms]" />
                <span className="text-xs text-slate-500 ml-2">Searching college records...</span>
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-4 border-t border-slate-200 bg-white flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your exams, timetable, notes, or any topic..."
            className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-sm font-semibold text-white transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </DashboardShell>
  );
}
