import { useState, useEffect, useRef } from 'react';
import type { FamilyProfile } from '../types/health';
import { getApiUrl } from '../lib/api';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  error?: boolean;
}

interface AiAssistantViewProps {
  profile: FamilyProfile;
  seedPrompt?: string | null;
  onClearSeedPrompt: () => void;
}

export function AiAssistantView({
  profile,
  seedPrompt,
  onClearSeedPrompt,
}: AiAssistantViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hello ${profile.firstName}. I have your ${profile.syncedRecordsCount} medical records, latest lab values, medications, today's nutrition, and ${profile.insurance.planName} policy loaded. Ask anything about your trends or upcoming care.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([
      {
        id: `welcome-${profile.id}`,
        role: 'assistant',
        content: `Hello! I'm reviewing ${profile.fullName}'s unified health vault (${profile.syncedRecordsCount} records, ${profile.labValues.length} recent lab markers, and ${profile.medications.length} active medications). How can I help today?`,
      },
    ]);
  }, [profile.id, profile.fullName, profile.syncedRecordsCount, profile.labValues.length, profile.medications.length]);

  useEffect(() => {
    if (seedPrompt && !loading) {
      void sendMessage(seedPrompt);
      onClearSeedPrompt();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const profileContext = {
        fullName: profile.fullName,
        age: profile.age,
        relation: profile.relation,
        bloodGroup: profile.bloodGroup,
        allergies: profile.allergies,
        surgeries: profile.surgeries,
        heartRate: profile.heartRate,
        stepsToday: profile.stepsToday,
        waterLiters: profile.waterLiters,
        calorieGoal: profile.calorieGoal,
        mealsToday: profile.meals,
        labValues: profile.labValues,
        medications: profile.medications,
        appointments: profile.appointments,
        records: profile.records.map((r) => ({
          title: r.title,
          category: r.category,
          provider: r.provider,
          date: r.date,
          summary: r.summary,
          findings: r.findings,
        })),
        insurance: profile.insurance,
      };

      const res = await fetch(getApiUrl('/api/ai/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => !m.error)
            .map((m) => ({ role: m.role, content: m.content })),
          profileContext,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: data.reply!,
        },
      ]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to reach AI assistant.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: message,
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const quickPrompts = [
    'Explain my latest lab values',
    'Questions for Dr. Sharma visit',
    'Dinner ideas for remaining kcal',
    'Check my insurance coverage',
  ];

  return (
    <>
      <section
        aria-label="AI Assistant header"
        className="px-page-margin lg:px-8 pt-gutter-sm pb-gutter-md flex items-end justify-between gap-gutter-sm"
      >
        <div>
          <p className="font-label text-label-md text-light-on-primary-container dark:text-dark-primary">
            Personal Health Intelligence · {profile.firstName}
          </p>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            AI Health Assistant
          </h1>
        </div>
      </section>

      <main className="flex-1 px-page-margin lg:px-8 pb-gutter-lg flex flex-col gap-gutter-md max-w-4xl w-full lg:mx-auto">
        {/* Context Banner */}
        <div className="rounded-xl bg-light-secondary dark:bg-dark-surface-container-low text-light-on-secondary p-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <span className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                auto_awesome
              </span>
            </span>
            <div className="min-w-0">
              <p className="font-title text-title-md text-light-on-secondary truncate">
                Grounded in {profile.fullName}’s Vault
              </p>
              <p className="font-body text-body-sm text-dark-primary truncate">
                {profile.syncedRecordsCount} records · {profile.labValues.length} labs ·{' '}
                {profile.medications.length} active meds
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex rounded-full bg-vital-lime text-botanical-green px-gutter-sm py-0.5 font-label text-label-sm font-semibold shrink-0">
            Private Context
          </span>
        </div>

        {/* Suggested Prompts */}
        <div className="flex items-center gap-gutter-sm overflow-x-auto no-scrollbar pb-1">
          {quickPrompts.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => void sendMessage(q)}
              className="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-2 min-h-[44px] font-label text-label-sm text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary whitespace-nowrap shrink-0 transition-colors disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Message Feed */}
        <div className="flex-1 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-md min-h-[260px] lg:max-h-[54vh] overflow-y-auto">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-gutter-md py-2.5 font-body text-body-md leading-relaxed whitespace-pre-line ${
                  msg.error
                    ? 'bg-status-critical-container text-status-critical'
                    : msg.role === 'user'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-xl px-gutter-md py-2.5 bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-body-sm flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md animate-spin" aria-hidden="true">
                  progress_activity
                </span>
                <span>Reviewing health records…</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="flex items-center gap-gutter-sm"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about ${profile.firstName}’s labs, meds, meals, or insurance…`}
            className="flex-1 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg py-2.5 min-h-[48px] font-body text-base lg:text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="w-12 h-12 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              send
            </span>
          </button>
        </form>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
          Informational health summary only — always confirm clinical decisions with your physician.
        </p>
      </main>
    </>
  );
}
