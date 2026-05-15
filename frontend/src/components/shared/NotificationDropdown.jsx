import { useEffect, useRef, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { X, Bell, CheckCheck, Filter, ChevronRight, Check, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useNotificationStore from '../../store/notificationStore';
import api from '../../lib/axios';
import { toast } from 'react-hot-toast';

const typeColors = {
  invitation: '#6366f1',
  status_change: '#f59e0b',
  deadline: '#ef4444',
  comment: '#06b6d4',
  approval: '#10b981',
  general: '#64748b',
};

const typeIcons = {
  invitation: '📩',
  status_change: '🔄',
  deadline: '⏰',
  comment: '💬',
  approval: '✅',
  general: '🔔',
};

const groupNotifications = (notifications) => {
  const groups = { Today: [], Yesterday: [], Earlier: [] };
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  notifications.forEach((n) => {
    const d = new Date(n.createdAt);
    if (d >= today) groups.Today.push(n);
    else if (d >= yesterday) groups.Yesterday.push(n);
    else groups.Earlier.push(n);
  });

  return Object.entries(groups).filter(([_, items]) => items.length > 0);
};

export default function NotificationDropdown({ onClose }) {
  const { notifications, markRead, markAllRead, fetchNotifications } = useNotificationStore();
  const [filter, setFilter] = useState('All');
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const filtered = useMemo(() => {
    if (filter === 'All') return notifications;
    if (filter === 'Unread') return notifications.filter((n) => !n.read);
    if (filter === 'Invitations') return notifications.filter((n) => n.type === 'invitation');
    return notifications;
  }, [notifications, filter]);

  const grouped = useMemo(() => groupNotifications(filtered.slice(0, 10)), [filtered]);

  const handleInviteAction = async (id, projectId, action) => {
    try {
      await api.patch(`/projects/${projectId}/respond`, { response: action });
      await markRead(id);
      toast.success(`Invitation ${action.toLowerCase()}`);
      fetchNotifications();
    } catch (err) {
      toast.error('Action failed');
    }
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      className="absolute right-0 top-12 w-80 rounded-2xl shadow-2xl z-50 overflow-hidden"
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
      }}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b bg-white/5" style={{ borderColor: 'var(--color-border)' }}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center">
              <Bell size={16} className="text-indigo-400" />
            </div>
            <span className="font-bold text-sm">Activity</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={markAllRead}
              className="p-1.5 hover:bg-white/5 rounded-lg transition-colors text-indigo-400"
              title="Mark all as read"
            >
              <CheckCheck size={16} />
            </button>
            <button onClick={onClose} className="p-1.5 hover:bg-white/5 rounded-lg transition-colors">
              <X size={16} style={{ color: 'var(--color-muted)' }} />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {['All', 'Unread', 'Invitations'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-[10px] px-2.5 py-1 rounded-full font-semibold transition-all whitespace-nowrap ${
                filter === f
                  ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="max-h-[400px] overflow-y-auto no-scrollbar">
        {grouped.length === 0 ? (
          <div className="py-12 text-center">
            <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-700">
              <Bell size={24} className="opacity-20" />
            </div>
            <p className="text-sm font-medium" style={{ color: 'var(--color-muted)' }}>All caught up!</p>
            <p className="text-xs mt-1 opacity-50">No {filter.toLowerCase()} found</p>
          </div>
        ) : (
          grouped.map(([label, items]) => (
            <div key={label}>
              <div className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-white/[0.02]">
                {label}
              </div>
              {items.map((n) => (
                <motion.div
                  layout
                  key={n._id}
                  onClick={() => !n.read && markRead(n._id)}
                  className={`group relative flex items-start gap-3 px-4 py-3 border-b last:border-0 transition-all ${
                    n.read ? 'opacity-60' : 'bg-indigo-500/[0.03]'
                  }`}
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 shadow-inner"
                    style={{ background: `${typeColors[n.type] || '#64748b'}15`, border: `1px solid ${typeColors[n.type] || '#64748b'}30` }}
                  >
                    {typeIcons[n.type] || '🔔'}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold truncate pr-4">{n.title}</p>
                      {!n.read && (
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
                      )}
                    </div>
                    <p className="text-[11px] mt-0.5 line-clamp-2 leading-relaxed text-slate-400">
                      {n.message}
                    </p>
                    
                    {/* Invitation Actions */}
                    {!n.read && n.type === 'invitation' && n.relatedProject && (
                      <div className="flex gap-2 mt-2" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleInviteAction(n._id, n.relatedProject, 'Accepted')}
                          className="flex-1 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-[10px] font-bold hover:bg-emerald-500/20 transition-colors border border-emerald-500/20"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => handleInviteAction(n._id, n.relatedProject, 'Declined')}
                          className="flex-1 py-1 rounded-lg bg-rose-500/10 text-rose-400 text-[10px] font-bold hover:bg-rose-500/20 transition-colors border border-rose-500/20"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                    
                    <p className="text-[9px] mt-2 font-medium opacity-40 uppercase tracking-tighter">
                      {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="p-3 bg-white/[0.02] border-t" style={{ borderColor: 'var(--color-border)' }}>
        <Link
          to="/notifications"
          onClick={onClose}
          className="flex items-center justify-center gap-2 py-2 rounded-xl bg-white/5 text-[11px] font-bold hover:bg-white/10 transition-all border border-white/5"
        >
          View Archive <ChevronRight size={12} />
        </Link>
      </div>
    </motion.div>
  );
}
