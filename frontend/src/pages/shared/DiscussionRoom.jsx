import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Send, MessageSquare, Loader2, Users, Hash, ArrowLeft,
  Circle, Paperclip, Smile, Search, Bell, ChevronDown, Phone, Video, Info
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../lib/axios';
import useAuthStore from '../../store/authStore';
import { getSocket } from '../../lib/socket';
import { usePresence } from '../../hooks/usePresence';

const ROLE_COLORS = {
  Admin: { bg: '#EFF6FF', text: '#2563EB', dot: '#2563EB', light: '#DBEAFE' },
  Author: { bg: '#F0FDF4', text: '#16A34A', dot: '#16A34A', light: '#DCFCE7' },
  Editor: { bg: '#FFFBEB', text: '#D97706', dot: '#D97706', light: '#FEF3C7' },
};

function Avatar({ name, role, size = 36, showOnline = false }) {
  const rc = ROLE_COLORS[role] || ROLE_COLORS.Author;
  return (
    <div style={{ position: 'relative', flexShrink: 0, width: size, height: size }}>
      <div style={{
        width: size, height: size, borderRadius: '50%',
        backgroundColor: rc.bg, border: `2px solid ${rc.light}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: size * 0.38, fontWeight: 700, color: rc.text,
      }}>
        {name?.charAt(0).toUpperCase()}
      </div>
      {showOnline && (
        <div style={{
          position: 'absolute', bottom: 1, right: 1,
          width: size * 0.28, height: size * 0.28,
          borderRadius: '50%', background: '#16A34A',
          border: '2px solid #fff',
        }} />
      )}
    </div>
  );
}

function ChatBubble({ message, isOwn }) {
  const rc = ROLE_COLORS[message.sender?.role] || ROLE_COLORS.Author;
  const time = new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return (
    <div style={{
      display: 'flex', gap: 12, alignItems: 'flex-start',
      flexDirection: isOwn ? 'row-reverse' : 'row', marginBottom: 2,
      padding: '4px 0',
    }}>
      {!isOwn && <Avatar name={message.sender?.name} role={message.sender?.role} size={36} />}
      <div style={{ maxWidth: '68%', display: 'flex', flexDirection: 'column', alignItems: isOwn ? 'flex-end' : 'flex-start', gap: 4 }}>
        {!isOwn && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: rc.text }}>{message.sender?.name}</span>
            <span style={{
              fontSize: 10, fontWeight: 600, padding: '2px 7px', borderRadius: 99,
              backgroundColor: rc.bg, color: rc.text, textTransform: 'uppercase', letterSpacing: '0.05em',
            }}>{message.sender?.role}</span>
          </div>
        )}
        <div style={{
          padding: '10px 16px',
          borderRadius: isOwn ? '18px 18px 4px 18px' : '4px 18px 18px 18px',
          backgroundColor: isOwn ? '#2563EB' : '#F1F5F9',
          color: isOwn ? '#fff' : '#0F172A', fontSize: 14, lineHeight: 1.6,
          wordBreak: 'break-word', boxShadow: isOwn ? '0 2px 8px rgba(37,99,235,0.25)' : '0 1px 3px rgba(0,0,0,0.06)',
        }}>
          {message.text}
        </div>
        <span style={{ fontSize: 11, color: '#94A3B8', paddingInline: 4 }}>{time}</span>
      </div>
    </div>
  );
}

function TypingBubble({ user: typingUser }) {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', padding: '4px 0' }}>
      <Avatar name={typingUser.name} role={typingUser.role} size={36} />
      <div>
        <div style={{ fontSize: 12, color: '#64748B', marginBottom: 4 }}>{typingUser.name} is typing…</div>
        <div style={{
          padding: '10px 16px', backgroundColor: '#F1F5F9',
          borderRadius: '4px 18px 18px 18px', display: 'flex', gap: 5, alignItems: 'center',
        }}>
          {[0, 0.2, 0.4].map((delay, i) => (
            <div key={i} style={{
              width: 7, height: 7, borderRadius: '50%', backgroundColor: '#94A3B8',
              animation: `typeBounce 1.2s ${delay}s infinite`,
            }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function DateSeparator({ date }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0 12px' }}>
      <div style={{ flex: 1, height: 1, backgroundColor: '#E2E8F0' }} />
      <span style={{
        fontSize: 11, fontWeight: 600, color: '#94A3B8', whiteSpace: 'nowrap',
        padding: '4px 12px', backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: 99,
      }}>{date}</span>
      <div style={{ flex: 1, height: 1, backgroundColor: '#E2E8F0' }} />
    </div>
  );
}

export default function DiscussionRoom() {
  const { projectId } = useParams();
  const { user } = useAuthStore();
  const [messages, setMessages] = useState([]);
  const [project, setProject] = useState(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const [inputFocused, setInputFocused] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const socket = getSocket();

  const { emitTypingStart, emitTypingStop } = usePresence(socket, projectId, user, setOnlineUsers);

  useEffect(() => {
    Promise.all([
      api.get(`/messages?projectId=${projectId}`),
      api.get(`/projects/${projectId}`),
    ]).then(([msgsRes, projRes]) => {
      setMessages(msgsRes.data);
      setProject(projRes.data.project);
    }).catch(() => toast.error('Failed to load discussion'))
      .finally(() => setLoading(false));

    socket.on('new-message', (msg) => {
      setMessages(prev => {
        if (prev.some(m => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
    });
    socket.on('user-typing', ({ user: typingU, isTyping }) => {
      if (typingU._id === user?._id) return;
      setTypingUser(isTyping ? typingU : null);
    });
    return () => { socket.off('new-message'); socket.off('user-typing'); };
  }, [projectId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const sendMessage = async () => {
    if (!input.trim() || sending) return;
    const text = input.trim();
    setInput('');
    emitTypingStop();
    const optimistic = {
      _id: `opt-${Date.now()}`, text, sender: user,
      project: projectId, createdAt: new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimistic]);
    setSending(true);
    try {
      const { data } = await api.post('/messages', { projectId, text });
      setMessages(prev => prev.map(m => m._id === optimistic._id ? data : m));
      socket.emit('new-message', data);
    } catch {
      toast.error('Failed to send');
      setMessages(prev => prev.filter(m => m._id !== optimistic._id));
    } finally { setSending(false); }
  };

  const grouped = messages.reduce((acc, msg) => {
    const d = new Date(msg.createdAt).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    if (!acc[d]) acc[d] = [];
    acc[d].push(msg);
    return acc;
  }, {});

  const onlineCount = onlineUsers.filter(u => u._id !== user?._id).length + 1;
  const members = project?.members || [];

  const backHref = user?.role === 'Admin'
    ? `/admin/projects/${projectId}`
    : user?.role === 'Editor' ? '/editor/dashboard' : '/author/dashboard';

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: 320 }}>
      <Loader2 size={28} color="#2563EB" style={{ animation: 'spin 1s linear infinite' }} />
    </div>
  );

  return (
    <div style={{ display: 'flex', height: '100%', minHeight: 0, margin: '-32px', background: '#F8FAFC', fontFamily: 'Inter, sans-serif' }}>

      {/* ── LEFT SIDEBAR ── */}
      <div style={{
        width: 260, flexShrink: 0, background: '#fff',
        borderRight: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column',
        overflowY: 'auto',
      }}>
        {/* Back + Project name */}
        <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid #E2E8F0' }}>
          <Link to={backHref} style={{
            display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#64748B',
            textDecoration: 'none', marginBottom: 12, fontWeight: 500,
          }}>
            <ArrowLeft size={14} /> Back
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10, background: '#EFF6FF',
              border: '1px solid #DBEAFE', display: 'flex', alignItems: 'center',
              justifyContent: 'center', flexShrink: 0,
            }}>
              <MessageSquare size={18} color="#2563EB" />
            </div>
            <div>
              <p style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
                {project?.title || 'Discussion'}
              </p>
              <p style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>Team workspace</p>
            </div>
          </div>
        </div>

        {/* Channels */}
        <div style={{ padding: '16px 12px 8px' }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 8px', marginBottom: 6 }}>
            Channels
          </p>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 8,
            background: '#EFF6FF', cursor: 'pointer',
          }}>
            <Hash size={15} color="#2563EB" />
            <span style={{ fontSize: 13, fontWeight: 600, color: '#2563EB' }}>general</span>
            <span style={{
              marginLeft: 'auto', fontSize: 10, fontWeight: 700, background: '#2563EB',
              color: '#fff', borderRadius: 99, padding: '1px 6px',
            }}>{messages.length}</span>
          </div>
        </div>

        {/* Team Members */}
        <div style={{ padding: '12px 12px 8px', flex: 1 }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 8px', marginBottom: 8 }}>
            Team members
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Current user always shown */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 8px', borderRadius: 8 }}>
              <Avatar name={user?.name} role={user?.role} size={28} showOnline />
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.name} <span style={{ fontSize: 10, color: '#64748B' }}>(you)</span>
                </p>
                <p style={{ fontSize: 10, color: ROLE_COLORS[user?.role]?.text || '#64748B', fontWeight: 500 }}>{user?.role}</p>
              </div>
            </div>
            {onlineUsers.filter(u => u._id !== user?._id).map((u, i) => (
              <div key={u._id || i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 8px', borderRadius: 8 }}>
                <Avatar name={u.name} role={u.role} size={28} showOnline />
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 500, color: '#0F172A', lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.name}</p>
                  <p style={{ fontSize: 10, color: ROLE_COLORS[u.role]?.text || '#64748B', fontWeight: 500 }}>{u.role}</p>
                </div>
              </div>
            ))}
            {members.map((m, i) => {
              const memberId = m.user?._id || m.user;
              if (memberId === user?._id) return null;
              if (onlineUsers.some(u => u._id === memberId)) return null;
              const memberData = m.user || {};
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 8px', borderRadius: 8, opacity: 0.55 }}>
                  <Avatar name={memberData.name} role={m.role} size={28} />
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 500, color: '#0F172A', lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{memberData.name || 'Member'}</p>
                    <p style={{ fontSize: 10, color: '#94A3B8', fontWeight: 500 }}>Offline</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Online count */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Circle size={8} style={{ fill: '#16A34A', color: '#16A34A' }} />
            <span style={{ fontSize: 12, color: '#64748B', fontWeight: 500 }}>{onlineCount} online</span>
          </div>
        </div>
      </div>

      {/* ── CENTER: CHAT ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
        {/* Channel header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 24px', height: 60, borderBottom: '1px solid #E2E8F0',
          background: '#fff', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Hash size={18} color="#64748B" />
            <span style={{ fontSize: 16, fontWeight: 700, color: '#0F172A' }}>general</span>
            <span style={{ fontSize: 13, color: '#94A3B8' }}>·</span>
            <span style={{ fontSize: 13, color: '#64748B' }}>Team discussion for {project?.title}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {[Search, Bell, Info].map((Icon, i) => (
              <button key={i} style={{
                width: 34, height: 34, borderRadius: 8, border: 'none',
                background: 'none', cursor: 'pointer', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                color: '#64748B',
              }}>
                <Icon size={16} />
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px', background: '#FAFAFA', minHeight: 0 }}>
          {messages.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 12, opacity: 0.5 }}>
              <div style={{ width: 64, height: 64, borderRadius: 16, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Hash size={28} color="#2563EB" />
              </div>
              <p style={{ fontSize: 18, fontWeight: 700, color: '#0F172A' }}>Welcome to #general</p>
              <p style={{ fontSize: 14, color: '#64748B' }}>This is the beginning of your team discussion.</p>
            </div>
          ) : (
            Object.entries(grouped).map(([date, msgs]) => (
              <div key={date}>
                <DateSeparator date={date} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {msgs.map(msg => (
                    <ChatBubble key={msg._id} message={msg} isOwn={msg.sender?._id === user?._id || msg.sender === user?._id} />
                  ))}
                </div>
              </div>
            ))
          )}
          {typingUser && <TypingBubble user={typingUser} />}
          <div ref={bottomRef} />
        </div>

        {/* Input Bar */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid #E2E8F0', background: '#fff', flexShrink: 0 }}>
          <div style={{
            display: 'flex', alignItems: 'flex-end', gap: 0,
            background: '#F8FAFC', border: `2px solid ${inputFocused ? '#2563EB' : '#E2E8F0'}`,
            borderRadius: 14, transition: 'border-color 0.15s', overflow: 'hidden',
          }}>
            <button style={{ padding: '12px 14px', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex', alignItems: 'center' }}>
              <Paperclip size={18} />
            </button>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => { setInput(e.target.value); emitTypingStart(); }}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              placeholder={`Message #general…`}
              rows={1}
              style={{
                flex: 1, background: 'transparent', border: 'none', outline: 'none',
                resize: 'none', fontSize: 14, color: '#0F172A', lineHeight: 1.6,
                maxHeight: 140, fontFamily: 'Inter, sans-serif', padding: '13px 8px',
                minHeight: 52,
              }}
            />
            <button style={{ padding: '12px 14px', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex', alignItems: 'center' }}>
              <Smile size={18} />
            </button>
            <button
              onClick={sendMessage}
              disabled={!input.trim() || sending}
              style={{
                margin: '8px', width: 40, height: 40, borderRadius: 10, border: 'none', flexShrink: 0,
                backgroundColor: input.trim() ? '#2563EB' : '#E2E8F0',
                color: input.trim() ? '#fff' : '#94A3B8',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: input.trim() ? 'pointer' : 'not-allowed', transition: 'all 0.15s',
              }}
            >
              {sending ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={16} />}
            </button>
          </div>
          <p style={{ fontSize: 11, color: '#CBD5E1', textAlign: 'center', marginTop: 8 }}>
            Enter to send · Shift+Enter for new line
          </p>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div style={{
        width: 260, flexShrink: 0, background: '#fff',
        borderLeft: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column',
        overflowY: 'auto',
      }}>
        {/* Online Now */}
        <div style={{ padding: '20px 16px 12px', borderBottom: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
            <Users size={14} color="#64748B" />
            <span style={{ fontSize: 12, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Online · {onlineCount}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar name={user?.name} role={user?.role} size={34} showOnline />
              <div>
                <p style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{user?.name}</p>
                <p style={{ fontSize: 11, color: '#16A34A', fontWeight: 500 }}>● Active</p>
              </div>
            </div>
            {onlineUsers.filter(u => u._id !== user?._id).map((u, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Avatar name={u.name} role={u.role} size={34} showOnline />
                <div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{u.name}</p>
                  <p style={{ fontSize: 11, color: '#16A34A', fontWeight: 500 }}>● Active</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Project Details */}
        <div style={{ padding: '16px' }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>Project Info</p>
          {project && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ padding: 14, background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <p style={{ fontSize: 12, fontWeight: 500, color: '#64748B', marginBottom: 4 }}>Anthology</p>
                <p style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>{project.title}</p>
              </div>
              {project.genre && (
                <div style={{ padding: '8px 14px', background: '#EFF6FF', borderRadius: 8, display: 'inline-flex', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#2563EB' }}>{project.genre}</span>
                </div>
              )}
              <div style={{ padding: 14, background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <p style={{ fontSize: 12, fontWeight: 500, color: '#64748B', marginBottom: 4 }}>Total Members</p>
                <p style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{(members.length || 0) + 1}</p>
              </div>
              <div style={{ padding: 14, background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <p style={{ fontSize: 12, fontWeight: 500, color: '#64748B', marginBottom: 4 }}>Messages</p>
                <p style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>{messages.length}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes typeBounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-5px)} }
      `}</style>
    </div>
  );
}
