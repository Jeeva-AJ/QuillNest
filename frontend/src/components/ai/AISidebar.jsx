import { useState, useRef, useEffect } from 'react';
import { X, Bot, Send, Loader2, Sparkles, Mic, Copy, Check, RotateCcw, Wand2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '../../store/authStore';
import api from '../../lib/axios';
import { toast } from 'react-hot-toast';

const roleConfig = {
  Admin: {
    title: 'Project Analyst',
    subtitle: 'Velocity, stats, and team optimization',
    color: '#6366f1',
    placeholder: 'Ask about project health or team velocity...',
    templates: [
      { label: 'Summarize Progress', prompt: 'Give me a executive summary of our current project progress and any risks.' },
      { label: 'Identify Bottlenecks', prompt: 'Which chapters are falling behind the average velocity?' },
    ],
  },
  Author: {
    title: 'Writing Assistant',
    subtitle: 'Creativity, prompts, and character depth',
    color: '#10b981',
    placeholder: 'I need help with a chapter opening...',
    templates: [
      { label: 'Plot Twist', prompt: 'Suggest a surprising plot twist for my current chapter.' },
      { label: 'Refine Dialogue', prompt: 'Rewrite this dialogue to be more tense: [PASTE HERE]' },
    ],
  },
  Editor: {
    title: 'Editorial Assistant',
    subtitle: 'Grammar, tone, and structural feedback',
    color: '#f59e0b',
    placeholder: 'Analyze this draft for tone consistency...',
    templates: [
      { label: 'Check Tone', prompt: 'Is the tone of this chapter consistent with the genre? [PASTE HERE]' },
      { label: 'Structural Review', prompt: 'Evaluate the pacing of this chapter and suggest improvements.' },
    ],
  },
};

export default function AISidebar({ onClose }) {
  const { user } = useAuthStore();
  const config = roleConfig[user?.role] || roleConfig.Author;
  const [messages, setMessages] = useState([
    {
      role: 'model',
      content: `Hello ${user?.name?.split(' ')[0]}! I'm your **${config.title}**. ${config.subtitle}. How can I assist you in reaching our milestone today?`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  const simulateStreaming = (text) => {
    let current = '';
    const words = text.split(' ');
    let i = 0;
    const interval = setInterval(() => {
      if (i < words.length) {
        current += (i === 0 ? '' : ' ') + words[i];
        setStreamingContent(current);
        i++;
      } else {
        clearInterval(interval);
        setMessages((prev) => [...prev, { role: 'model', content: text }]);
        setStreamingContent('');
        setLoading(false);
      }
    }, 40);
  };

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: msg }]);
    setLoading(true);

    try {
      const history = messages.map((m) => ({ role: m.role, content: m.content }));
      const { data } = await api.post('/ai/chat', { message: msg, history });
      simulateStreaming(data.reply);
    } catch {
      setMessages((prev) => [...prev, { role: 'model', content: 'Sorry, I encountered an error. Please try again.' }]);
      setLoading(false);
    }
  };

  const startSpeech = () => {
    if (!('webkitSpeechRecognition' in window)) {
      toast.error('Speech recognition not supported in this browser.');
      return;
    }
    const recognition = new window.webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      setInput((prev) => prev + ' ' + text);
    };
    recognition.start();
  };

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed right-0 top-0 h-full w-[400px] z-[100] flex flex-col glass-card border-l border-white/10"
      style={{ boxShadow: '-20px 0 60px rgba(0,0,0,0.4)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-white/5 bg-white/[0.02]">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg"
            style={{ background: `${config.color}22`, border: `1px solid ${config.color}44` }}>
            <Sparkles size={20} style={{ color: config.color }} />
          </div>
          <div>
            <p className="font-black text-sm tracking-tight uppercase">{config.title}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: config.color }} />
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Active System</p>
            </div>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl transition-colors border border-white/5">
          <X size={18} className="text-slate-500" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 no-scrollbar">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            {msg.role === 'model' && (
              <div className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center bg-white/5 border border-white/10">
                <Bot size={14} style={{ color: config.color }} />
              </div>
            )}
            <div className="group relative max-w-[85%]">
              <div 
                className={`px-5 py-4 rounded-3xl text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-tr-none font-medium' 
                    : 'bg-white/5 border border-white/10 text-slate-200 rounded-tl-none'
                }`}
              >
                <div className="markdown-content">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                </div>
              </div>
              {msg.role === 'model' && (
                <button 
                  onClick={() => copyToClipboard(msg.content, i)}
                  className="absolute -right-8 top-0 p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  {copiedIndex === i ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} className="text-slate-500" />}
                </button>
              )}
            </div>
          </div>
        ))}

        {(loading || streamingContent) && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center bg-white/5 border border-white/10">
              <Bot size={14} style={{ color: config.color }} />
            </div>
            <div className="max-w-[85%] px-5 py-4 rounded-3xl rounded-tl-none bg-white/5 border border-white/10 text-sm leading-relaxed text-slate-200">
              {streamingContent ? (
                <div className="markdown-content">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {streamingContent + ' ▋'}
                  </ReactMarkdown>
                </div>
              ) : (
                <div className="flex gap-1.5 py-1">
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                </div>
              )}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Section */}
      <div className="p-6 border-t border-white/5 bg-white/[0.01]">
        {/* Smart Templates */}
        {messages.length <= 1 && !loading && (
          <div className="flex flex-wrap gap-2 mb-6">
            {config.templates.map((t, i) => (
              <button
                key={i}
                onClick={() => sendMessage(t.prompt)}
                className="flex items-center gap-2 text-[10px] px-3 py-2 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-all font-bold uppercase tracking-wider text-slate-400"
              >
                <Wand2 size={10} /> {t.label}
              </button>
            ))}
          </div>
        )}

        <div className="relative group">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder={config.placeholder}
            className="w-full pl-5 pr-24 py-4 rounded-3xl text-sm outline-none bg-white/5 border border-white/10 focus:border-indigo-500/50 transition-all resize-none min-h-[60px] max-h-[150px] no-scrollbar"
            style={{ color: 'var(--color-text)' }}
          />
          <div className="absolute right-3 bottom-3 flex items-center gap-2">
            <button
              onClick={startSpeech}
              className={`p-2.5 rounded-2xl transition-all ${isListening ? 'bg-rose-500 text-white animate-pulse' : 'hover:bg-white/10 text-slate-500'}`}
            >
              <Mic size={16} />
            </button>
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              className="p-2.5 rounded-2xl bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 disabled:opacity-30 disabled:shadow-none transition-all hover:scale-105 active:scale-95"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between mt-4">
          <button 
            onClick={() => setMessages([messages[0]])}
            className="flex items-center gap-1.5 text-[9px] font-bold text-slate-500 uppercase tracking-widest hover:text-slate-300 transition-colors"
          >
            <RotateCcw size={10} /> Reset Session
          </button>
          <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">
            Groq Llama 3 Active
          </p>
        </div>
      </div>
    </motion.div>
  );
}
