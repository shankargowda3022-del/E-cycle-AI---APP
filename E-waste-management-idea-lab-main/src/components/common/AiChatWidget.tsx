import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Loader2, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { apiUrl } from '../../services/apiConfig';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

const STARTER_PROMPTS = [
  'How do I wipe my data before recycling?',
  'What should I do with a swollen battery?',
  'Should I repair or recycle my laptop?',
  'How do I track my pickup request?'
];

export const AiChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: 'Hello! I am the E-Cycle AI Assistant. Ask me anything about e-waste recycling, device repair, battery safety, data wiping, or any general question.'
    }
  ]);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [messages, isOpen]);

  const handleResetChat = () => {
    if (isLoading) return;
    setMessages([
      {
        role: 'model',
        text: 'Hello! I am the E-Cycle AI Assistant. Ask me anything about e-waste recycling, device repair, battery safety, data wiping, or any general question.'
      }
    ]);
  };

  const sendMessage = async (textOverride?: string) => {
    const query = (textOverride ?? input).trim();
    if (!query || isLoading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text: query }];
    setMessages(nextMessages);
    if (!textOverride) setInput('');
    setIsLoading(true);

    try {
      const res = await fetch(apiUrl('/api/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: messages.slice(-8)
        })
      });
      const raw = await res.text();
      let data: any = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        data = {};
      }

      if (res.ok && data?.success && data?.reply) {
        setMessages([...nextMessages, { role: 'model', text: data.reply }]);
      } else {
        setMessages([
          ...nextMessages,
          {
            role: 'model',
            text: data?.error || 'I could not reach the assistant right now. Please try again.'
          }
        ]);
      }
    } catch {
      setMessages([
        ...nextMessages,
        {
          role: 'model',
          text: 'Network error while contacting the assistant. Please check your connection and try again.'
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-[90] flex flex-col items-end gap-3 pointer-events-none">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto w-[calc(100vw-2rem)] max-w-[380px] sm:w-[390px] h-[min(68dvh,500px)] sm:h-[520px] glass-panel border border-[#D5E3D8] shadow-[0_24px_48px_-16px_rgba(20,83,45,0.28)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-gradient-to-r from-[#166534] to-[#15803D] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-[#D1FAE5]" />
                </div>
                <div>
                  <div className="text-xs font-semibold leading-tight">E-Cycle AI Assistant</div>
                  <div className="text-[10px] text-[#D1FAE5]/90">E-Waste &amp; General Support</div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleResetChat}
                  className="p-1.5 rounded-xl hover:bg-white/15 text-white/90 transition-colors cursor-pointer"
                  aria-label="Reset conversation"
                  title="New chat"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-xl hover:bg-white/15 text-white/90 transition-colors cursor-pointer"
                  aria-label="Close assistant"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#F8FAF7]/90">
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#166534] text-white rounded-br-sm shadow-sm'
                        : 'bg-white border border-[#D5E3D8] text-[#14532D] rounded-bl-sm shadow-[0_2px_8px_-4px_rgba(20,83,45,0.08)]'
                    }`}
                  >
                    {msg.text}
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-white border border-[#D5E3D8] text-[#5E7A68] text-xs flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#166534]" />
                    <span>Thinking...</span>
                  </div>
                </div>
              )}

              {messages.length === 1 && (
                <div className="pt-1 flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="text-[11px] px-2.5 py-1.5 rounded-xl bg-white border border-[#D5E3D8] text-[#14532D] hover:border-[#166534] hover:bg-[#D1FAE5]/30 transition-colors text-left cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 bg-white border-t border-[#D5E3D8] flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about e-waste or anything else..."
                className="flex-1 px-3 py-2 glass-input text-xs"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="p-2.5 glass-btn-primary disabled:opacity-50 cursor-pointer shrink-0"
                aria-label="Send message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setIsOpen((v) => !v)}
        className="pointer-events-auto px-4 py-3 glass-btn-primary rounded-full shadow-[0_14px_28px_-8px_rgba(22,101,52,0.45)] flex items-center gap-2 text-xs font-semibold cursor-pointer"
      >
        {isOpen ? <X className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
        <span>{isOpen ? 'Close' : 'Ask E-Cycle AI'}</span>
      </motion.button>
    </div>
  );
};
