import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, BookMarked, Plus, ArrowRight, MessageSquare, AlertCircle, Loader2, FolderOpen } from 'lucide-react';
import api from '../../lib/axios';
import useAuthStore from '../../store/authStore';

export default function AuthorDashboard() {
  const [manuscripts, setManuscripts] = useState([]);
  const [loading, setLoading]         = useState(true);
  const { user }                      = useAuthStore();

  useEffect(() => {
    api.get('/manuscripts')
      .then(({ data }) => setManuscripts(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const activeCount  = manuscripts.length;
  const pendingCount = manuscripts.filter(m => m.status?.toLowerCase() === 'pending').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* ── PAGE HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-[700] text-slate-900 tracking-tight leading-tight">
            My Projects
          </h1>
          <p className="text-[15px] text-slate-500 mt-1">
            Welcome back, {user?.name?.split(' ')[0]}. Here are your manuscript contributions.
          </p>
        </div>
      </div>

      {/* ── STATS ROW ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="stat-card-label">Active manuscripts</span>
            <div className="stat-card-icon bg-blue-50">
              <FileText size={16} className="text-blue-600" />
            </div>
          </div>
          <div className="stat-card-value">{activeCount}</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="stat-card-label">Pending review</span>
            <div className="stat-card-icon bg-amber-50">
              <Clock size={16} className="text-amber-600" />
            </div>
          </div>
          <div className="stat-card-value">{pendingCount}</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="stat-card-label">Published works</span>
            <div className="stat-card-icon bg-green-50">
              <BookMarked size={16} className="text-green-600" />
            </div>
          </div>
          <div className="stat-card-value">0</div>
        </div>
      </div>

      {/* ── MANUSCRIPTS TABLE / LIST ── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[16px] font-[600] text-slate-900">Manuscripts</h2>
          <span className="text-[13px] text-slate-400">{manuscripts.length} total</span>
        </div>

        {manuscripts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <FolderOpen size={22} />
            </div>
            <p className="empty-state-title">No manuscripts yet</p>
            <p className="empty-state-desc">
              You haven't been assigned to any anthology chapters. Check your notifications for pending invitations.
            </p>
            <Link to="/notifications" className="btn btn-primary btn-sm">
              View notifications
            </Link>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {/* Table header */}
            <div className="grid grid-cols-[1fr_140px_120px_52px_80px] gap-4 px-5 py-3 border-b border-slate-100 bg-slate-50">
              <span className="text-[12px] font-[600] text-slate-500 uppercase tracking-wide">Chapter</span>
              <span className="text-[12px] font-[600] text-slate-500 uppercase tracking-wide">Anthology</span>
              <span className="text-[12px] font-[600] text-slate-500 uppercase tracking-wide">Status</span>
              <span className="text-[12px] font-[600] text-slate-500 uppercase tracking-wide">Chat</span>
              <span className="text-[12px] font-[600] text-slate-500 uppercase tracking-wide"></span>
            </div>
            {/* Rows */}
            {manuscripts.map((ms) => (
              <div
                key={ms._id}
                className="grid grid-cols-[1fr_140px_120px_52px_80px] gap-4 items-center px-5 py-4 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FileText size={14} className="text-blue-600" />
                  </div>
                  <span className="text-[14px] font-[500] text-slate-800 truncate">
                    {ms.chapterTitle}
                  </span>
                </div>
                <span className="text-[13px] text-slate-500 truncate">
                  {ms.project?.title ?? '—'}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className={`badge ${
                    ms.status === 'Approved'         ? 'badge-green' :
                    ms.status === 'PendingReview'    ? 'badge-amber' :
                    ms.status === 'ChangesRequested' ? 'badge-red'   : 'badge-gray'
                  }`}>
                    {ms.status ?? 'Draft'}
                  </span>
                  {ms.status === 'ChangesRequested' && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: '#DC2626', animation: 'pulse 2s infinite' }}>
                      <AlertCircle size={11} /> Feedback ready
                    </span>
                  )}
                </div>
                {ms.project?._id && (
                  <Link
                    to={`/author/discussion/${ms.project._id}`}
                    title="Team Discussion"
                    className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 hover:bg-blue-100 transition-colors"
                  >
                    <MessageSquare size={14} className="text-blue-600" />
                  </Link>
                )}
                <Link
                  to={`/author/workspace/${ms._id}`}
                  className={`btn btn-sm ${
                    ms.status === 'ChangesRequested'
                      ? 'btn-danger'
                      : 'btn-secondary opacity-0 group-hover:opacity-100 transition-opacity'
                  }`}
                  style={ms.status === 'ChangesRequested' ? { background: '#FEF2F2', color: '#DC2626', border: '1.5px solid #FECACA', fontWeight: 700 } : {}}
                >
                  {ms.status === 'ChangesRequested' ? 'View Feedback' : 'Open'}
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}