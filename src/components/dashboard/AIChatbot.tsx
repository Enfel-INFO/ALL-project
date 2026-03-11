// src/components/dashboard/AIChatbot.tsx
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Send, X, Bot, Loader2, ImageIcon } from 'lucide-react';

interface Message { role: 'user' | 'assistant'; text: string; }

const INITIAL: Message[] = [
  { role: 'assistant', text: "Hi! I'm EngiDev AI. Ask me anything about technical English or CS concepts 🚀" },
];

export default function AIChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(INITIAL);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    setMessages(prev => [...prev, {
      role: 'assistant',
      text: "That's a great question about technical English! In CS documentation, clear and precise language is critical. Would you like me to give you an example sentence using that concept?",
    }]);
    setLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[60]">
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            onClick={() => setOpen(true)}
            className="relative w-14 h-14 rounded-full flex items-center justify-center"
            style={{ background: 'var(--grad-primary)', boxShadow: '0 8px 32px rgba(79,70,229,0.5)' }}>
            <MessageCircle className="w-6 h-6 text-white" />
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-4 w-4 bg-pink-500" />
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="glass-xx w-[350px] sm:w-[400px] h-[540px] flex flex-col overflow-hidden"
            style={{ borderRadius: 28 }}>
            {/* Header */}
            <div className="flex items-center justify-between p-4"
              style={{ borderBottom: '1px solid var(--gl-stroke)', background: 'linear-gradient(135deg,rgba(79,70,229,0.15),rgba(168,85,247,0.15))' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ background: 'var(--grad-primary)' }}>
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-black text-sm" style={{ color: 'var(--txt)', fontFamily: "'Outfit', sans-serif" }}>
                    EngiDev AI
                  </p>
                  <p className="text-xs flex items-center gap-1" style={{ color: '#10b981' }}>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" /> Online
                  </p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="btn-glass" style={{ padding: '6px 8px' }}>
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] px-4 py-3 text-sm leading-relaxed`}
                    style={{
                      borderRadius: m.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                      background: m.role === 'user' ? 'var(--grad-primary)' : 'var(--gl-fill-md)',
                      border: m.role === 'user' ? 'none' : '1px solid var(--gl-stroke)',
                      color: m.role === 'user' ? '#fff' : 'var(--txt-2)',
                    }}>
                    {m.text}
                  </div>
                </motion.div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="px-4 py-3 flex items-center gap-2"
                    style={{ background: 'var(--gl-fill-md)', border: '1px solid var(--gl-stroke)', borderRadius: '18px 18px 18px 4px' }}>
                    <Loader2 className="w-4 h-4 animate-spin" style={{ color: '#818cf8' }} />
                    <span className="text-xs" style={{ color: 'var(--txt-3)' }}>Thinking…</span>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Input */}
            <div className="p-4" style={{ borderTop: '1px solid var(--gl-stroke)' }}>
              <div className="flex items-center gap-2">
                <button onClick={() => fileRef.current?.click()}
                  className="btn-glass" style={{ padding: '8px 10px' }}>
                  <ImageIcon className="w-4 h-4" style={{ color: '#818cf8' }} />
                </button>
                <input type="file" ref={fileRef} className="hidden" accept="image/*" />
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && send()}
                  placeholder="Ask about CS English…"
                  className="glass-input flex-1"
                  style={{ padding: '8px 14px' }}
                />
                <button onClick={send} disabled={!input.trim() || loading}
                  className="btn-primary" style={{ padding: '8px 12px' }}>
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}