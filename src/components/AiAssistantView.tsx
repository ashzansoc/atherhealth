import { useState, useEffect, useRef, type ChangeEvent } from 'react';
import type { FamilyProfile } from '../types/health';
import { getApiUrl } from '../lib/api';
import { BrandMark } from './BrandMark';
import { ModalSheet } from './ModalSheet';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  attachmentName?: string;
  error?: boolean;
}

interface ConversationThread {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

interface PendingAttachment {
  name: string;
  mimeType: string;
  imageBase64?: string;
  textContent?: string;
}

interface AiAssistantViewProps {
  profile: FamilyProfile;
  seedPrompt?: string | null;
  onClearSeedPrompt: () => void;
  onOpenEmergencyId: () => void;
  onShowToast?: (msg: string) => void;
}

const HISTORY_STORAGE_KEY = 'aetherhealth_ai_threads_v1';

export function AiAssistantView({
  profile,
  seedPrompt,
  onClearSeedPrompt,
  onOpenEmergencyId,
  onShowToast,
}: AiAssistantViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [attachment, setAttachment] = useState<PendingAttachment | null>(null);
  const [listening, setListening] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [threadsByProfile, setThreadsByProfile] = useState<Record<string, ConversationThread[]>>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as Record<string, ConversationThread[]>;
    } catch {
      // Ignore storage errors
    }
    return {};
  });

  const bottomRef = useRef<HTMLDivElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const profileThreads = threadsByProfile[profile.id] ?? [];

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(threadsByProfile));
    } catch {
      // Ignore storage quota errors
    }
  }, [threadsByProfile]);

  useEffect(() => {
    // Reset active thread when switching family member
    setMessages([]);
    setActiveThreadId(null);
    setAttachment(null);
    setInput('');
  }, [profile.id]);

  useEffect(() => {
    if (seedPrompt && !loading) {
      void sendMessage(seedPrompt);
      onClearSeedPrompt();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedPrompt]);

  useEffect(() => {
    if (messages.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  function saveThread(threadId: string, threadMessages: ChatMessage[]) {
    if (threadMessages.length === 0) return;
    const firstUser = threadMessages.find((m) => m.role === 'user');
    const title = (firstUser?.content ?? 'Health briefing').slice(0, 48);
    const updatedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setThreadsByProfile((prev) => {
      const existing = prev[profile.id] ?? [];
      const filtered = existing.filter((t) => t.id !== threadId);
      const nextThread: ConversationThread = {
        id: threadId,
        title,
        updatedAt,
        messages: threadMessages,
      };
      return {
        ...prev,
        [profile.id]: [nextThread, ...filtered].slice(0, 12),
      };
    });
  }

  function startNewConversation() {
    setMessages([]);
    setActiveThreadId(null);
    setAttachment(null);
    setInput('');
    setMenuOpen(false);
    setHistoryOpen(false);
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if ((!trimmed && !attachment) || loading) return;

    const currentAttachment = attachment;
    const messageText = trimmed || `Please review this attached file (${currentAttachment?.name}).`;
    const threadId = activeThreadId ?? `thread-${Date.now()}`;
    if (!activeThreadId) {
      setActiveThreadId(threadId);
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: messageText,
      attachmentName: currentAttachment?.name,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setAttachment(null);
    setLoading(true);
    saveThread(threadId, nextHistory);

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
          attachment: currentAttachment ?? undefined,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
      };
      const completed = [...nextHistory, aiMsg];
      setMessages(completed);
      saveThread(threadId, completed);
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

  async function handleFileSelected(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      if (file.type.startsWith('image/')) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result ?? ''));
          reader.onerror = () => reject(new Error('Could not read image'));
          reader.readAsDataURL(file);
        });
        const imageBase64 = dataUrl.split(',')[1];
        if (imageBase64) {
          setAttachment({
            name: file.name,
            mimeType: file.type || 'image/jpeg',
            imageBase64,
          });
        }
      } else {
        const textContent = await file.text();
        setAttachment({
          name: file.name,
          mimeType: file.type || 'text/plain',
          textContent,
        });
      }
    } catch {
      onShowToast?.('Could not attach selected file');
    }
  }

  function handleVoiceInput() {
    type SpeechRecCtor = new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
      stop: () => void;
    };

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecCtor;
      webkitSpeechRecognition?: SpeechRecCtor;
    };
    const SpeechRec = win.SpeechRecognition ?? win.webkitSpeechRecognition;

    if (!SpeechRec) {
      onShowToast?.('Voice input is not supported in this browser');
      return;
    }

    if (listening) {
      setListening(false);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setListening(true);
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      rec.onerror = () => {
        setListening(false);
      };
      rec.onend = () => {
        setListening(false);
      };
      rec.start();
    } catch {
      setListening(false);
      onShowToast?.('Unable to start microphone');
    }
  }

  const nextAppointment = profile.appointments[0];
  const latestRecord = profile.records[0];

  const promptCards = [
    {
      title: 'Explain labs',
      icon: 'science',
      iconColor: 'text-light-primary dark:text-dark-primary',
      description: latestRecord
        ? `Break down your ${latestRecord.date.replace(/, \d{4}/, '')} ${latestRecord.title}.`
        : 'Break down your latest blood panel & Vitamin D report.',
      prompt: `Explain my latest lab values and ${latestRecord?.title ?? 'recent blood report'} in simple terms, highlighting anything outside normal range.`,
    },
    {
      title: 'Compare labs',
      icon: 'compare_arrows',
      iconColor: 'text-spectrum-violet',
      description: 'Track changes between August and December.',
      prompt: 'Compare my lab trends over time between August and December and note what improved or needs attention.',
    },
    {
      title: 'Summarise',
      icon: 'description',
      iconColor: 'text-status-normal dark:text-dark-primary',
      description: 'Review active meds, allergies, and timeline.',
      prompt: 'Summarise my active medications, known allergies, recent symptoms, and overall health timeline.',
    },
    {
      title: 'Doctor visit',
      icon: 'bolt',
      iconColor: 'text-status-attention dark:text-amber-400',
      description: nextAppointment
        ? `Prepare briefing for ${nextAppointment.doctorName} on ${nextAppointment.shortDate}.`
        : 'Prepare questions and vitals summary for your next visit.',
      prompt: `Prepare a concise pre-visit briefing and 4 smart questions for my upcoming appointment with ${nextAppointment?.doctorName ?? 'my physician'} (${nextAppointment?.shortDate ?? 'soon'}).`,
    },
  ];

  const isWelcomeState = messages.length === 0;

  return (
    <div className="flex-1 flex flex-col justify-between">
      {/* Top Utility Bar (Matching Stitch aetherAI header) */}
      <header className="px-4 sm:px-6 lg:px-8 pt-safe-top lg:pt-2 pb-gutter-sm flex items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={() => setHistoryOpen(true)}
          aria-label="Conversation history"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface shadow-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            menu
          </span>
        </button>

        <div className="flex items-center gap-1.5 min-w-0">
          <BrandMark variant="color" alt="AetherAI logo" className="w-5 h-5 sm:w-6 sm:h-6" />
          <span className="font-headline text-sm sm:text-title-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0">
            <strong className="font-bold">aether</strong>
            <span className="font-normal text-light-primary dark:text-dark-primary">AI</span>
          </span>
        </div>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Conversation options"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface shadow-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              more_horiz
            </span>
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-52 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant shadow-lg p-1.5 z-50"
            >
              <button
                type="button"
                role="menuitem"
                onClick={startNewConversation}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              >
                <span className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary" aria-hidden="true">
                  edit_square
                </span>
                <span>New conversation</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  setHistoryOpen(true);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              >
                <span className="material-symbols-outlined text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true">
                  history
                </span>
                <span>Past conversations</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenEmergencyId();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left font-label text-label-md text-status-critical dark:text-dark-error hover:bg-status-critical-container/40"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  emergency
                </span>
                <span>Emergency ID</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Center Content */}
      {isWelcomeState ? (
        <main className="flex-1 px-4 sm:px-6 lg:px-8 flex flex-col justify-center gap-gutter-xl py-gutter-lg max-w-2xl w-full mx-auto">
          {/* Centered Editorial Greeting */}
          <section
            aria-label="AI Assistant greeting"
            className="text-center flex flex-col items-center gap-gutter-xs px-gutter-sm"
          >
            <p className="font-headline text-headline-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Hi, {profile.firstName}
            </p>
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              How can I help today?
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-[290px] sm:max-w-md pt-gutter-xs">
              I&apos;m here to help — from explaining lab reports to preparing doctor briefings.
            </p>
          </section>

          {/* 2x2 Suggested Prompt Cards */}
          <section
            aria-label="Suggested health questions"
            className="grid grid-cols-2 gap-gutter-sm lg:gap-4 items-stretch"
          >
            {promptCards.map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={() => void sendMessage(card.prompt)}
                className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md lg:p-4 shadow-sm flex flex-col items-start gap-gutter-sm text-left hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change h-full"
              >
                <div className="flex items-center gap-gutter-xs">
                  <span
                    className={`material-symbols-outlined text-title-md ${card.iconColor}`}
                    aria-hidden="true"
                  >
                    {card.icon}
                  </span>
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {card.title}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {card.description}
                </p>
              </button>
            ))}
          </section>
        </main>
      ) : (
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-gutter-sm flex flex-col gap-gutter-sm max-w-2xl w-full mx-auto min-h-0">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {profile.fullName} · {profile.syncedRecordsCount} records grounded
            </span>
            <button
              type="button"
              onClick={startNewConversation}
              className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline min-h-[36px] shrink-0"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                add
              </span>
              <span>New chat</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto flex flex-col gap-gutter-md py-gutter-xs min-h-[240px] max-h-[54dvh] lg:max-h-[56vh] pr-0.5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-gutter-md py-2.5 font-body text-body-md leading-relaxed whitespace-pre-line ${
                    msg.error
                      ? 'bg-status-critical-container text-status-critical'
                      : msg.role === 'user'
                      ? 'bg-light-secondary dark:bg-dark-primary text-light-on-secondary dark:text-dark-on-primary shadow-sm'
                      : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface shadow-sm'
                  }`}
                >
                  {msg.attachmentName && (
                    <div className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 font-label text-label-sm mb-1.5">
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        attach_file
                      </span>
                      <span className="truncate max-w-[200px]">{msg.attachmentName}</span>
                    </div>
                  )}
                  <div>{msg.content}</div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-xl px-gutter-md py-2.5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-body-sm flex items-center gap-2 shadow-sm">
                  <span className="material-symbols-outlined text-title-md animate-spin text-light-primary dark:text-dark-primary" aria-hidden="true">
                    progress_activity
                  </span>
                  <span>Reviewing {profile.firstName}&apos;s vault…</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </main>
      )}

      {/* Bottom Composer Dock + Safety Bar */}
      <section
        aria-label="Message composer"
        className="px-4 sm:px-6 lg:px-8 pb-gutter-md max-w-2xl w-full mx-auto flex flex-col gap-gutter-sm"
      >
        <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-1.5 flex flex-col gap-1.5">
          {/* Safety & Provenance Strip */}
          <div className="flex items-center justify-between px-gutter-sm pt-1 gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="material-symbols-outlined text-body-md text-light-primary dark:text-dark-primary shrink-0"
                aria-hidden="true"
              >
                verified_user
              </span>
              <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface truncate">
                AI observations · Not a medical diagnosis
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenEmergencyId}
              className="font-label text-label-sm text-status-critical dark:text-dark-error hover:underline shrink-0 py-1 px-1"
            >
              Emergency?
            </button>
          </div>

          {/* Crisp White Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-md shadow-sm"
          >
            {attachment && (
              <div className="flex items-center justify-between gap-2 rounded-lg bg-light-primary-container dark:bg-dark-primary-container px-2.5 py-1.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="material-symbols-outlined text-body-md text-light-primary dark:text-dark-on-primary-container"
                    aria-hidden="true"
                  >
                    {attachment.imageBase64 ? 'image' : 'description'}
                  </span>
                  <span className="font-label text-label-sm text-light-on-primary-container dark:text-dark-on-primary-container truncate">
                    {attachment.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachment(null)}
                  aria-label="Remove attachment"
                  className="text-light-on-primary-container dark:text-dark-on-primary-container p-1"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            )}

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything ..."
              aria-label="Ask AetherHealth AI anything"
              className="w-full border-0 p-0 bg-transparent font-body text-base lg:text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
            />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-gutter-sm">
                <input
                  ref={docInputRef}
                  type="file"
                  accept=".txt,.csv,.json,.md,.pdf,image/*"
                  className="hidden"
                  onChange={(e) => void handleFileSelected(e)}
                />
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleFileSelected(e)}
                />
                <button
                  type="button"
                  onClick={() => docInputRef.current?.click()}
                  aria-label="Attach medical document"
                  className="w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface flex items-center justify-center transition-colors"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    attach_file
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  aria-label="Upload report image"
                  className="w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface flex items-center justify-center transition-colors"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    add_photo_alternate
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  aria-label="Voice input"
                  aria-pressed={listening}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                    listening
                      ? 'bg-status-critical-container text-status-critical'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {listening ? 'graphic_eq' : 'mic'}
                  </span>
                </button>
                <button
                  type="submit"
                  disabled={loading || (!input.trim() && !attachment)}
                  aria-label="Send message"
                  className="w-10 h-10 rounded-full bg-light-secondary dark:bg-dark-primary text-light-on-secondary dark:text-dark-on-primary flex items-center justify-center hover:bg-light-primary transition-colors duration-state-change disabled:opacity-45"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    send
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Conversation History Sheet */}
      <ModalSheet
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        title="Conversation History"
        subtitle={`${profile.fullName} · Private AI threads`}
      >
        <div className="flex flex-col gap-gutter-sm">
          <button
            type="button"
            onClick={startNewConversation}
            className="w-full rounded-xl bg-light-primary text-light-on-primary py-2.5 min-h-[44px] font-label text-label-md flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>Start new conversation</span>
          </button>

          {profileThreads.length === 0 ? (
            <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-lg text-center">
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No saved conversations for {profile.firstName} yet.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {profileThreads.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setMessages(t.messages);
                    setActiveThreadId(t.id);
                    setHistoryOpen(false);
                  }}
                  className={`w-full text-left rounded-xl border p-gutter-md flex items-center justify-between gap-2 transition-colors ${
                    activeThreadId === t.id
                      ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary'
                      : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {t.title}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {t.messages.length} messages · {t.updatedAt}
                    </p>
                  </div>
                  <span
                    className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                    aria-hidden="true"
                  >
                    chevron_right
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setThreadsByProfile((prev) => ({ ...prev, [profile.id]: [] }));
                  startNewConversation();
                }}
                className="mt-1 font-label text-label-sm text-status-critical dark:text-dark-error hover:underline self-end py-1"
              >
                Clear history
              </button>
            </div>
          )}
        </div>
      </ModalSheet>
    </div>
  );
}
