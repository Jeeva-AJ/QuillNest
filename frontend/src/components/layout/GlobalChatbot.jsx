import { useState } from 'react';
import { Bot, X, Minimize2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import AISidebar from '../ai/AISidebar';
import useAuthStore from '../../store/authStore';

const ROLE_COLORS = {
  Admin:  '#7C3AED',
  Editor: '#16A34A',
  Author: '#2563EB',
};

export default function GlobalChatbot() {
  const [open, setOpen]         = useState(false);
  const [minimized, setMinimized] = useState(false);
  const { user }                = useAuthStore();

  const accentColor = ROLE_COLORS[user?.role] || '#2563EB';

  return (
    <>
      {/* ── CHAT PANEL ── */}
      <AnimatePresence>
        {open && !minimized && (
          <motion.div
            key="chatbot-panel"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              bottom: 96,
              right: 24,
              zIndex: 200,
              width: 380,
              height: 560,
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#ffffff',
              border: '1px solid #E2E8F0',
              borderRadius: 16,
              boxShadow: '0 20px 60px rgba(15, 23, 42, 0.15)',
              overflow: 'hidden',
            }}
          >
            {/* Panel header bar */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '12px 16px',
              borderBottom: '1px solid #E2E8F0',
              backgroundColor: '#F8FAFC',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: 8, backgroundColor: accentColor,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Bot size={14} color="#fff" />
                </div>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', lineHeight: 1 }}>
                    AI Assistant
                  </p>
                  <p style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                    {user?.role} workspace
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  onClick={() => setMinimized(true)}
                  style={{ padding: 6, border: 'none', background: 'none', cursor: 'pointer', color: '#94A3B8', borderRadius: 6 }}
                >
                  <Minimize2 size={14} />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  style={{ padding: 6, border: 'none', background: 'none', cursor: 'pointer', color: '#94A3B8', borderRadius: 6 }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Embed AISidebar content area */}
            <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
              <ChatContent accentColor={accentColor} user={user} />
            </div>
          </motion.div>
        )}

        {/* Minimized pill */}
        {open && minimized && (
          <motion.button
            key="minimized-pill"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            onClick={() => setMinimized(false)}
            style={{
              position: 'fixed', bottom: 96, right: 24, zIndex: 200,
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 16px', borderRadius: 99,
              backgroundColor: '#ffffff', border: '1px solid #E2E8F0',
              boxShadow: '0 4px 16px rgba(15,23,42,0.12)',
              cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#0F172A',
            }}
          >
            <Bot size={14} color={accentColor} />
            AI Assistant
            <span style={{
              width: 8, height: 8, borderRadius: '50%', backgroundColor: '#16A34A',
            }} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── FAB TRIGGER ── */}
      <motion.button
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => { setOpen(o => !o); setMinimized(false); }}
        style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 200,
          width: 52, height: 52, borderRadius: '50%',
          backgroundColor: open ? '#475569' : accentColor,
          color: '#fff', border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 8px 24px ${accentColor}40`,
          transition: 'background-color 0.2s',
        }}
        title="AI Assistant"
      >
        <AnimatePresence mode="wait">
          {open
            ? <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}><X size={20} /></motion.span>
            : <motion.span key="bot" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}><Bot size={20} /></motion.span>
          }
        </AnimatePresence>
      </motion.button>
    </>
  );
}

/* ── Inline chat content (avoids full-screen AISidebar layout) ── */
import { useState as useS, useRef, useEffect } from 'react';
import { Send, Loader2, Wand2, RotateCcw } from 'lucide-react';
import api from '../../lib/axios';

const TEMPLATES = {
  Admin:  ['Summarize project progress', 'Identify bottlenecks', 'Team velocity analysis'],
  Author: ['Plot twist ideas', 'Improve my dialogue', 'Chapter outline help'],
  Editor: ['Check tone consistency', 'Structural review', 'Grammar analysis'],
};

function ChatContent({ accentColor, user }) {
  const [messages, setMessages] = useS([
    { role: 'model', text: `Hi ${user?.name?.split(' ')[0]}! I'm your AI assistant. How can I help?` }
  ]);
  const [input, setInput]       = useS('');
  const [loading, setLoading]   = useS(false);
  const bottomRef               = useRef(null);
  const templates               = TEMPLATES[user?.role] || TEMPLATES.Author;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');
    const next = [...messages, { role: 'user', text: msg }];
    setMessages(next);
    setLoading(true);
    try {
      const history = messages.map(m => ({ role: m.role, content: m.text }));
      const { data } = await api.post('/ai/chat', { message: msg, history });
      setMessages(prev => [...prev, { role: 'model', text: data.reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I ran into an error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {messages.map((m, i) => (
          <div key={i} style={{
            display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
          }}>
            <div style={{
              maxWidth: '80%', padding: '10px 14px', borderRadius: 12,
              fontSize: 13, lineHeight: 1.55,
              backgroundColor: m.role === 'user' ? accentColor : '#F1F5F9',
              color: m.role === 'user' ? '#fff' : '#0F172A',
              borderBottomRightRadius: m.role === 'user' ? 4 : 12,
              borderBottomLeftRadius: m.role === 'model' ? 4 : 12,
            }}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: 6, padding: '8px 14px' }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{
                width: 7, height: 7, borderRadius: '50%', backgroundColor: '#CBD5E1',
                animation: `bounce 1.2s ${i * 0.2}s infinite`,
              }} />
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      {messages.length <= 1 && (
        <div style={{ padding: '0 12px 8px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {templates.map((t, i) => (
            <button key={i} onClick={() => send(t)} style={{
              fontSize: 11, padding: '5px 10px', borderRadius: 6,
              border: '1px solid #E2E8F0', background: '#F8FAFC',
              color: '#475569', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4,
            }}>
              <Wand2 size={10} /> {t}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{ padding: '8px 12px 12px', borderTop: '1px solid #E2E8F0', display: 'flex', gap: 8 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Ask anything…"
          style={{
            flex: 1, height: 38, padding: '0 12px', borderRadius: 8,
            border: '1px solid #E2E8F0', fontSize: 13, outline: 'none',
            fontFamily: 'Inter, sans-serif', color: '#0F172A',
          }}
        />
        <button
          onClick={() => send()}
          disabled={!input.trim() || loading}
          style={{
            width: 38, height: 38, borderRadius: 8, border: 'none',
            backgroundColor: input.trim() ? accentColor : '#E2E8F0',
            color: input.trim() ? '#fff' : '#94A3B8',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: input.trim() ? 'pointer' : 'not-allowed',
          }}
        >
          {loading ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={15} />}
        </button>
      </div>

      <style>{`
        @keyframes bounce { 0%,80%,100%{ transform:scale(0.6); } 40%{ transform:scale(1); } }
        @keyframes spin   { from{ transform:rotate(0deg); } to{ transform:rotate(360deg); } }
      `}</style>
    </div>
  );
}
