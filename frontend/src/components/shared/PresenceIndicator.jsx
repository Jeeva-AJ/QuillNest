import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, MousePointer2, Zap, Activity } from 'lucide-react';

const ROLE_COLORS = {
  Admin: '#6366f1',
  Author: '#10b981',
  Editor: '#f59e0b',
};

const STATUS_CONFIG = {
  active: { color: '#10b981', label: 'Active' },
  idle: { color: '#f59e0b', label: 'Idle' },
  dnd: { color: '#ef4444', label: 'Do Not Disturb' },
};

function UserHoverCard({ user }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 w-48 rounded-2xl shadow-2xl z-[100] overflow-hidden border border-white/10"
      style={{ background: 'var(--color-surface)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
    >
      <div className="h-12 w-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20" />
      <div className="px-4 pb-4 -mt-6">
        <div 
          className="w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold text-white border-4 border-[#111827] shadow-xl"
          style={{ background: `linear-gradient(135deg, ${ROLE_COLORS[user.role]}, ${ROLE_COLORS[user.role]}88)` }}
        >
          {user.name?.charAt(0).toUpperCase()}
        </div>
        <div className="mt-2">
          <p className="text-sm font-bold truncate">{user.name}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: STATUS_CONFIG[user.status || 'active'].color }} />
            <p className="text-[10px] font-medium text-slate-400">{user.role} · {STATUS_CONFIG[user.status || 'active'].label}</p>
          </div>
        </div>
        
        <div className="mt-4 pt-3 border-t border-white/5 space-y-2">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Recent Activity</p>
          {(user.recentActions || ['Viewing dashboard', 'Joining project']).map((action, i) => (
            <div key={i} className="flex items-center gap-2 text-[10px] text-slate-300">
              <Activity size={10} className="text-indigo-400" />
              <span className="truncate">{action}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function PresenceIndicator({ users = [], maxShow = 5, showTyping = null }) {
  const [hoveredUser, setHoveredUser] = useState(null);
  const visible = users.slice(0, maxShow);
  const overflow = users.length - maxShow;

  if (users.length === 0 && !showTyping) return null;

  return (
    <div className="flex items-center gap-3">
      {/* Stacked Avatars */}
      <div className="flex -space-x-3">
        <AnimatePresence>
          {visible.map((u, i) => (
            <div 
              key={u._id} 
              className="relative"
              onMouseEnter={() => setHoveredUser(u._id)}
              onMouseLeave={() => setHoveredUser(null)}
            >
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`w-9 h-9 rounded-2xl flex items-center justify-center text-xs font-bold text-white border-2 cursor-pointer transition-all hover:-translate-y-1 hover:z-20 relative group ${
                  u.isEditing ? 'animate-pulse-ring' : ''
                }`}
                style={{
                  background: `linear-gradient(135deg, ${ROLE_COLORS[u.role] || '#6366f1'}, ${ROLE_COLORS[u.role] || '#6366f1'}88)`,
                  borderColor: 'var(--color-bg)',
                  boxShadow: u.isEditing ? `0 0 15px ${ROLE_COLORS[u.role]}44` : 'none',
                }}
              >
                {u.name?.charAt(0).toUpperCase()}
                
                {/* Status indicator ring */}
                <span
                  className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 shadow-sm"
                  style={{ 
                    background: STATUS_CONFIG[u.status || 'active'].color, 
                    borderColor: 'var(--color-bg)' 
                  }}
                />
              </motion.div>

              {hoveredUser === u._id && <UserHoverCard user={u} />}
            </div>
          ))}
        </AnimatePresence>

        {overflow > 0 && (
          <div
            className="w-9 h-9 rounded-2xl flex items-center justify-center text-[10px] font-bold border-2 backdrop-blur-md"
            style={{ background: 'rgba(255,255,255,0.05)', borderColor: 'var(--color-bg)', color: 'var(--color-muted)' }}
          >
            +{overflow}
          </div>
        )}
      </div>

      {/* Typing indicator */}
      {showTyping && (
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20"
        >
          <div className="flex gap-1">
            <motion.span 
              animate={{ y: [0, -3, 0] }}
              transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
              className="w-1 h-1 rounded-full bg-indigo-400" 
            />
            <motion.span 
              animate={{ y: [0, -3, 0] }}
              transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
              className="w-1 h-1 rounded-full bg-indigo-400" 
            />
            <motion.span 
              animate={{ y: [0, -3, 0] }}
              transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }}
              className="w-1 h-1 rounded-full bg-indigo-400" 
            />
          </div>
          <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-tighter">
            {showTyping.name} is typing
          </span>
        </motion.div>
      )}
    </div>
  );
}
