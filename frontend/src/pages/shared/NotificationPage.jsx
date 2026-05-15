import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Check, X, Loader2, Mail, Clock, MessageSquare } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useNotificationStore from '../../store/notificationStore';
import api from '../../lib/axios';

const TYPE_META = {
  invitation:    { emoji: '📩', color: '#2563EB', bg: '#EFF6FF', label: 'Invitation' },
  status_change: { emoji: '🔄', color: '#D97706', bg: '#FFFBEB', label: 'Status update' },
  deadline:      { emoji: '⏰', color: '#DC2626', bg: '#FEF2F2', label: 'Deadline' },
  comment:       { emoji: '💬', color: '#0891B2', bg: '#ECFEFF', label: 'Comment' },
  approval:      { emoji: '✅', color: '#16A34A', bg: '#F0FDF4', label: 'Approved' },
  general:       { emoji: '🔔', color: '#64748B', bg: '#F8FAFC', label: 'General' },
};

export default function NotificationPage() {
  const { notifications, fetchNotifications, markRead, markAllRead } = useNotificationStore();
  const navigate = useNavigate();

  useEffect(() => { fetchNotifications(); }, []);

  const unread = notifications.filter(n => !n.read);
  const read   = notifications.filter(n =>  n.read);

  const handleClick = async (n) => {
    await markRead(n._id);
    if (n.link) navigate(n.link);
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.025em' }}>Notifications</h1>
          <p style={{ fontSize: 14, color: '#64748B', marginTop: 4 }}>
            {unread.length} unread · {notifications.length} total
          </p>
        </div>
        {unread.length > 0 && (
          <button
            onClick={markAllRead}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '8px 16px', borderRadius: 8,
              border: '1px solid #BFDBFE', backgroundColor: '#EFF6FF',
              fontSize: 13, fontWeight: 500, color: '#2563EB', cursor: 'pointer',
            }}
          >
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {unread.length > 0 && (
            <Section title="New" items={unread} handleClick={handleClick} />
          )}
          {read.length > 0 && (
            <Section title="Earlier" items={read} handleClick={handleClick} muted />
          )}
        </div>
      )}
    </div>
  );
}

function Section({ title, items, handleClick, muted }) {
  return (
    <div>
      <p style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
        {title}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map(n => (
          n.type === 'invitation'
            ? <InvitationCard key={n._id} n={n} muted={muted} />
            : <NotificationCard key={n._id} n={n} handleClick={handleClick} muted={muted} />
        ))}
      </div>
    </div>
  );
}

/* ── Standard notification card ── */
function NotificationCard({ n, handleClick, muted }) {
  const meta = TYPE_META[n.type] || TYPE_META.general;
  return (
    <div
      onClick={() => handleClick(n)}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 14,
        padding: '14px 16px', borderRadius: 10,
        backgroundColor: muted ? '#fff' : `${meta.color}06`,
        border: `1px solid ${muted ? '#E2E8F0' : `${meta.color}20`}`,
        cursor: 'pointer', opacity: muted ? 0.65 : 1,
        transition: 'opacity 0.15s, box-shadow 0.15s',
      }}
      onMouseEnter={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }}
      onMouseLeave={e => { e.currentTarget.style.opacity = muted ? '0.65' : '1'; e.currentTarget.style.boxShadow = 'none'; }}
    >
      <div style={{
        width: 36, height: 36, borderRadius: 8, flexShrink: 0,
        backgroundColor: meta.bg, border: `1px solid ${meta.color}20`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17,
      }}>
        {meta.emoji}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 2 }}>{n.title}</p>
        <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5 }}>{n.message}</p>
        <p style={{ fontSize: 11, color: '#94A3B8', marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
          <Clock size={10} /> {new Date(n.createdAt).toLocaleString()}
        </p>
      </div>
      {!n.read && (
        <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: meta.color, flexShrink: 0, marginTop: 4 }} />
      )}
    </div>
  );
}

/* ── Invitation card with Accept / Decline buttons ── */
function InvitationCard({ n, muted }) {
  const [status, setStatus]   = useState(null); // null | 'Accepted' | 'Declined'
  const [loading, setLoading] = useState('');
  const { markRead }          = useNotificationStore();

  const respond = async (response) => {
    setLoading(response);
    try {
      if (!n.relatedProject) throw new Error('No project linked to this invitation');
      await api.patch(`/projects/${n.relatedProject}/respond`, { response });
      await markRead(n._id);
      setStatus(response);
      toast.success(response === 'Accepted' ? '🎉 You joined the project!' : 'Invitation declined');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not respond to invitation');
    } finally {
      setLoading('');
    }
  };

  if (status === 'Accepted') {
    return (
      <div style={{
        padding: '14px 16px', borderRadius: 10, backgroundColor: '#F0FDF4',
        border: '1px solid #BBF7D0', display: 'flex', alignItems: 'center', gap: 12,
        opacity: muted ? 0.65 : 1,
      }}>
        <div style={{ fontSize: 17 }}>✅</div>
        <div>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#15803D' }}>Invitation accepted</p>
          <p style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>{n.message}</p>
        </div>
      </div>
    );
  }

  if (status === 'Declined') {
    return (
      <div style={{
        padding: '14px 16px', borderRadius: 10, backgroundColor: '#FFF', 
        border: '1px solid #E2E8F0', opacity: 0.5,
      }}>
        <p style={{ fontSize: 13, color: '#94A3B8' }}>Invitation declined — {n.message}</p>
      </div>
    );
  }

  return (
    <div style={{
      padding: '16px 18px', borderRadius: 10,
      backgroundColor: muted ? '#fff' : '#EFF6FF',
      border: `1px solid ${muted ? '#E2E8F0' : '#BFDBFE'}`,
      opacity: muted ? 0.7 : 1,
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 14 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 8, flexShrink: 0,
          backgroundColor: '#DBEAFE', border: '1px solid #BFDBFE',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17,
        }}>
          📩
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 2 }}>{n.title}</p>
          <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5 }}>{n.message}</p>
          <p style={{ fontSize: 11, color: '#94A3B8', marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Clock size={10} /> {new Date(n.createdAt).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 10 }}>
        <button
          onClick={() => respond('Accepted')}
          disabled={!!loading}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            height: 36, padding: '0 20px', borderRadius: 8, border: 'none',
            backgroundColor: '#2563EB', color: '#fff',
            fontSize: 13, fontWeight: 600, cursor: 'pointer',
          }}
        >
          {loading === 'Accepted' ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <Check size={13} />}
          Accept
        </button>
        <button
          onClick={() => respond('Declined')}
          disabled={!!loading}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            height: 36, padding: '0 16px', borderRadius: 8,
            border: '1px solid #E2E8F0', backgroundColor: '#fff',
            fontSize: 13, fontWeight: 500, color: '#475569', cursor: 'pointer',
          }}
        >
          {loading === 'Declined' ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <X size={13} />}
          Decline
        </button>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div style={{
      textAlign: 'center', padding: '80px 24px',
      backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: 12,
    }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
        <Bell size={24} color="#94A3B8" />
      </div>
      <h3 style={{ fontSize: 16, fontWeight: 600, color: '#0F172A', marginBottom: 8 }}>All caught up!</h3>
      <p style={{ fontSize: 14, color: '#64748B' }}>No notifications yet. They'll appear here when team activity happens.</p>
    </div>
  );
}

// Style tag for animations
const _style = document.createElement('style');
_style.textContent = `@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`;
document.head.appendChild(_style);
