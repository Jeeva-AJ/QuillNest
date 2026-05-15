import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, Clock, AlertCircle, CheckCircle, BookOpen, MessageSquare, Loader2, ArrowRight } from 'lucide-react';
import api from '../../lib/axios';
import PresenceIndicator from '../../components/shared/PresenceIndicator';

const statusConfig = {
  PendingReview: { label: 'Pending Review', color: '#f59e0b', icon: Clock, bg: '#f59e0b15' },
  ChangesRequested: { label: 'Changes Requested', color: '#ef4444', icon: AlertCircle, bg: '#ef444415' },
  Approved: { label: 'Approved', color: '#10b981', icon: CheckCircle, bg: '#10b98115' },
};

export default function EditorDashboard() {
  const [manuscripts, setManuscripts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Editors see all manuscripts in projects they're part of
    api.get('/manuscripts')
      .then(({ data }) => setManuscripts(data))
      .finally(() => setLoading(false));
  }, []);

  const queue = manuscripts.filter((m) => m.status === 'PendingReview');
  const reviewed = manuscripts.filter((m) => ['ChangesRequested', 'Approved'].includes(m.status));

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#6366f1', borderTopColor: 'transparent' }} />
    </div>
  );

  return (
    <div className="space-y-10 animate-fade-in max-w-7xl mx-auto">
      <div className="flex items-end justify-between border-b border-white/5 pb-8">
        <div>
          <h2 className="text-4xl font-black tracking-tight">Curation Hub</h2>
          <p className="text-base font-medium text-slate-500 mt-3">
            Review author submissions and provide editorial feedback
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-8">
        {[
          { label: 'Awaiting Review', value: queue.length, color: '#f59e0b' },
          { label: 'Changes Requested', value: manuscripts.filter(m => m.status === 'ChangesRequested').length, color: '#ef4444' },
          { label: 'Approved', value: manuscripts.filter(m => m.status === 'Approved').length, color: '#10b981' },
        ].map((s) => (
          <div key={s.label} className="glass-card p-10 text-center">
            <p className="text-4xl font-black" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs font-bold uppercase tracking-[0.1em] mt-2" style={{ color: 'var(--color-muted)' }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Priority Queue */}
      {queue.length > 0 && (
        <div>
          <h2 className="text-base font-semibold mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#f59e0b' }} />
            Pending Review ({queue.length})
          </h2>
          <div className="grid gap-6">
            {queue.map((ms) => (
              <Link
                key={ms._id}
                to={`/editor/review/${ms._id}`}
                className="glass-card p-8 hover:border-yellow-500/30 transition-all duration-200 group block"
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center" style={{ background: '#f59e0b18' }}>
                    <ClipboardCheck size={20} style={{ color: '#f59e0b' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold group-hover:text-yellow-400 transition-colors">{ms.chapterTitle}</h3>
                    <p className="text-sm mt-0.5" style={{ color: 'var(--color-muted)' }}>
                      by {ms.author?.name} · {ms.project?.title}
                    </p>
                    <div className="flex gap-3 mt-2 text-xs" style={{ color: 'var(--color-muted)' }}>
                      <span>{ms.pageCount} pages</span>
                      <span>{ms.wordCount?.toLocaleString()} words</span>
                      {ms.submittedAt && (
                        <span>Submitted {new Date(ms.submittedAt).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full font-medium shrink-0" style={{ background: '#f59e0b18', color: '#f59e0b' }}>
                     Needs Review
                  </span>
                  {ms.project?._id && (
                    <Link
                      to={`/editor/discussion/${ms.project._id}`}
                      onClick={e => e.stopPropagation()}
                      title="Team Discussion"
                      className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 hover:bg-blue-100 transition-colors shrink-0"
                    >
                      <MessageSquare size={14} className="text-blue-600" />
                    </Link>
                  )}
                  <ArrowRight size={16} className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: '#f59e0b' }} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Previously Reviewed */}
      {reviewed.length > 0 && (
        <div>
          <h2 className="text-base font-semibold mb-3">Previously Reviewed</h2>
          <div className="grid gap-3">
            {reviewed.map((ms) => {
              const cfg = statusConfig[ms.status];
              const Icon = cfg?.icon || BookOpen;
              return (
                <Link
                  key={ms._id}
                  to={`/editor/review/${ms._id}`}
                  className="glass-card p-4 hover:border-indigo-500/20 transition-all duration-200 group block"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg shrink-0 flex items-center justify-center" style={{ background: cfg?.bg }}>
                      <Icon size={16} style={{ color: cfg?.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm truncate">{ms.chapterTitle}</h3>
                      <p className="text-xs truncate" style={{ color: 'var(--color-muted)' }}>by {ms.author?.name}</p>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full shrink-0" style={{ background: cfg?.bg, color: cfg?.color }}>
                      {cfg?.label}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {manuscripts.length === 0 && (
        <div className="glass-card p-12 text-center">
          <ClipboardCheck size={48} className="mx-auto mb-4 opacity-20" />
          <h3 className="font-semibold text-lg mb-2">No submissions yet</h3>
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
            Authors will appear here when they submit their chapters for review
          </p>
        </div>
      )}
    </div>
  );
}
