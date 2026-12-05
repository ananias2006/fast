import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Bot,
  Minus,
  RotateCcw,
  Send,
  AlertCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  buildWhatsappHandoffUrl,
  FAST_AR_BASE_WHATSAPP_URL,
  INITIAL_ASSISTANT_GREETING,
  type LeadQualification,
} from '../utils/whatsapp';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  handoffLead?: LeadQualification | null;
}

interface AiAssistantWidgetProps {
  isOpen: boolean;
  onOpen: () => void;
  onMinimize: () => void;
  pendingContextNote: string | null;
  pendingAutoPrompt: string | null;
  onConsumePendingPrompt: () => void;
}

export function AiAssistantWidget({
  isOpen,
  onOpen,
  onMinimize,
  pendingContextNote,
  pendingAutoPrompt,
  onConsumePendingPrompt,
}: AiAssistantWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'greeting-1',
      role: 'assistant',
      text: INITIAL_ASSISTANT_GREETING,
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Check real backend Gemini availability for truthful online indicator
  useEffect(() => {
    let active = true;
    fetch('/api/assistant/health')
      .then((res) => res.json())
      .then((data: { online?: boolean }) => {
        if (active) {
          setIsOnline(data.online === true);
        }
      })
      .catch(() => {
        if (active) {
          setIsOnline(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  // Scroll to bottom when messages or typing state changes
  useEffect(() => {
    if (isOpen && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  const sendMessageToAssistant = async (
    userText: string,
    overrideContextNote?: string | null,
  ) => {
    const trimmed = userText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInputText('');
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedHistory.map((m) => ({ role: m.role, text: m.text })),
          contextNote: overrideContextNote ?? pendingContextNote ?? undefined,
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        leadQualification?: LeadQualification;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error ?? 'Não foi possível concluir a resposta. Tente novamente.',
        );
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        handoffLead:
          data.leadQualification?.readyForWhatsappHandoff &&
          data.leadQualification.temperature === 'quente'
            ? data.leadQualification
            : null,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Ocorreu uma falha de comunicação. Você pode tentar novamente ou falar no WhatsApp.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Trigger auto prompt if user clicked a service/region/BTU CTA on the page
  useEffect(() => {
    if (isOpen && pendingAutoPrompt) {
      const promptToRun = pendingAutoPrompt;
      const contextToRun = pendingContextNote;
      onConsumePendingPrompt();
      void sendMessageToAssistant(promptToRun, contextToRun);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, pendingAutoPrompt]);

  const handleRestart = () => {
    setMessages([
      {
        id: `greeting-${Date.now()}`,
        role: 'assistant',
        text: INITIAL_ASSISTANT_GREETING,
      },
    ]);
    setInputText('');
    setErrorMessage(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessageToAssistant(inputText);
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label="Assistente virtual Fast Ar Condicionado SP"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mb-3 w-[calc(100vw-2rem)] sm:w-[390px] h-[min(540px,calc(100dvh-6rem))] bg-white border border-slate-200/90 rounded-2xl shadow-[0_24px_64px_rgba(15,23,42,0.16)] flex flex-col overflow-hidden"
          >
            {/* Assistant Header */}
            <header className="px-4 py-3.5 bg-white border-b border-slate-200/80 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                  <Bot className="w-4.5 h-4.5 text-blue-700" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-slate-900 truncate">
                    Fast Ar · Assistente Comercial
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    {isOnline === true ? (
                      <>
                        <span
                          className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Atendente online</span>
                      </>
                    ) : isOnline === false ? (
                      <span>Atendimento indisponível · Use o WhatsApp</span>
                    ) : (
                      <span>Verificando disponibilidade...</span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleRestart}
                  title="Reiniciar conversa"
                  aria-label="Reiniciar conversa"
                  className="w-8 h-8 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onMinimize}
                  title="Minimizar assistente"
                  aria-label="Minimizar assistente"
                  className="w-8 h-8 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <Minus className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Messages Thread */}
            <div
              ref={scrollContainerRef}
              className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-slate-50/50"
            >
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex flex-col ${
                    message.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
                      message.role === 'user'
                        ? 'bg-blue-700 text-white rounded-br-sm'
                        : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-sm shadow-[0_1px_2px_rgba(15,23,42,0.03)]'
                    }`}
                  >
                    {message.text}
                  </div>

                  {/* Step 5 WhatsApp Commercial Handoff Card */}
                  {message.handoffLead && (
                    <div className="mt-2 max-w-[88%] rounded-xl bg-white border border-blue-200 p-3 shadow-xs">
                      <p className="text-xs font-medium text-slate-800 mb-2">
                        Resumo pronto para atendimento comercial
                      </p>
                      <a
                        href={buildWhatsappHandoffUrl(message.handoffLead)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 w-full bg-blue-700 hover:bg-blue-800 text-white rounded-full px-4 py-2 text-xs font-medium transition-colors"
                      >
                        <span>Continuar pelo WhatsApp</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              ))}

              {/* Typing Animation */}
              {isLoading && (
                <div className="flex items-start" aria-label="Assistente digitando">
                  <div className="bg-white border border-slate-200/80 rounded-2xl rounded-bl-sm px-4 py-3 inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-typing-dot-1" />
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-typing-dot-2" />
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-typing-dot-3" />
                  </div>
                </div>
              )}

              {/* Error State */}
              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex flex-col gap-2"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                  <a
                    href={FAST_AR_BASE_WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-blue-700 hover:text-blue-800"
                  >
                    <span>Falar diretamente pelo WhatsApp</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            {/* Message Input */}
            <form
              onSubmit={handleSubmit}
              className="p-3 bg-white border-t border-slate-200/80 flex items-center gap-2 shrink-0"
            >
              <label htmlFor="assistant-input" className="sr-only">
                Digite sua mensagem para a assistente da Fast Ar
              </label>
              <input
                ref={inputRef}
                id="assistant-input"
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Digite sua dúvida ou serviço..."
                disabled={isLoading}
                className="flex-1 min-w-0 rounded-full bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isLoading || inputText.trim().length === 0}
                aria-label="Enviar mensagem"
                className="w-10 h-10 rounded-full bg-blue-700 hover:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-400 text-white inline-flex items-center justify-center shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating AI Launcher Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={onOpen}
          aria-label="Abrir assistente de IA Fast Ar"
          className="group relative inline-flex items-center gap-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-full pl-4 pr-5 py-3.5 shadow-[0_12px_32px_rgba(29,78,216,0.34)] transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <span className="relative flex items-center justify-center">
            {isOnline === true && (
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-white/30 motion-safe:animate-ping"
              />
            )}
            <Bot className="relative w-5 h-5" aria-hidden="true" />
          </span>
          <span className="text-sm font-medium whitespace-nowrap">Atendimento IA</span>
        </button>
      )}
    </div>
  );
}
