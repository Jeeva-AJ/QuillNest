import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, TrendingUp, Clock, Plus, ArrowRight, MessageSquare, Loader2, FolderOpen } from 'lucide-react';
import api from '../../lib/axios';

export default function AdminDashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    api.get('/projects')
      .then(({ data }) => setProjects(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalMembers = projects.reduce((s, p) => s + (p.members?.length ?? 0), 0);
  const activeCount  = projects.filter(p => p.status === 'Active').length;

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
            Dashboard
          </h1>
          <p className="text-[15px] text-slate-500 mt-1">
            Manage your anthology projects and team members.
          </p>
        </div>
        <Link to="/admin/projects/new" className="btn btn-primary gap-2 flex-shrink-0">
          <Plus size={16} />
          New anthology
        </Link>
      </div>

      {/* ── STATS ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="stat-card-label">Total projects</span>
            <div className="stat-card-icon bg-blue-50">
              <BookOpen size={16} className="text-blue-600" />
            </div>
          </div>
          <div className="stat-card-value">{projects.length}</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="stat-card-label">Active</span>
            <div className="stat-card-icon bg-green-50">
              <TrendingUp size={16} className="text-green-600" />
            </div>
          </div>
          <div className="stat-card-value">{activeCount}</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="stat-card-label">Team members</span>
            <div className="stat-card-icon bg-purple-50">
              <Users size={16} className="text-purple-600" />
            </div>
          </div>
          <div className="stat-card-value">{totalMembers}</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="stat-card-label">In review</span>
            <div className="stat-card-icon bg-amber-50">
              <Clock size={16} className="text-amber-600" />
            </div>
          </div>
          <div className="stat-card-value">{projects.length}</div>
        </div>
      </div>

      {/* ── PROJECT LIST ── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[16px] font-[600] text-slate-900">All anthologies</h2>
          <span className="text-[13px] text-slate-400">{projects.length} total</span>
        </div>

        {projects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <FolderOpen size={22} />
            </div>
            <p className="empty-state-title">No anthologies yet</p>
            <p className="empty-state-desc">
              Create your first anthology project and invite authors and editors to collaborate.
            </p>
            <Link to="/admin/projects/new" className="btn btn-primary btn-sm gap-2">
              <Plus size={14} />
              Create anthology
            </Link>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {/* Header */}
            <div className="grid grid-cols-[1fr_100px_120px_100px_60px_60px] gap-4 px-5 py-3 border-b border-slate-100 bg-slate-50">
              {['Project', 'Status', 'Progress', 'Members', 'Chat', ''].map(h => (
                <span key={h} className="text-[12px] font-[600] text-slate-500 uppercase tracking-wide">{h}</span>
              ))}
            </div>
            {/* Rows */}
            {projects.map((p) => {
              const progress = (p.targetPages && p.totalPages)
                ? Math.min(100, Math.round((p.totalPages / p.targetPages) * 100))
                : 0;
              return (
                <div
                  key={p._id}
                  className="grid grid-cols-[1fr_100px_120px_100px_60px_60px] gap-4 items-center px-5 py-4 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors group"
                >
                  {/* Title */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-[12px] font-[700] flex-shrink-0"
                      style={{ background: p.coverColor || '#2563EB' }}
                    >
                      {p.title?.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[14px] font-[500] text-slate-800 truncate">{p.title}</p>
                      {p.description && (
                        <p className="text-[12px] text-slate-400 truncate">{p.description}</p>
                      )}
                    </div>
                  </div>
                  {/* Status */}
                  <span className={`badge ${p.status === 'Active' ? 'badge-green' : 'badge-gray'}`}>
                    {p.status ?? 'Draft'}
                  </span>
                  {/* Progress */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[12px] text-slate-500">{progress}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                  {/* Members */}
                  <div className="flex items-center gap-1.5">
                    <Users size={13} className="text-slate-400" />
                    <span className="text-[13px] text-slate-500">{p.members?.length ?? 0}</span>
                  </div>
                  {/* Discussion */}
                  <Link
                    to={`/admin/discussion/${p._id}`}
                    title="Team Discussion"
                    className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 hover:bg-blue-100 transition-colors"
                  >
                    <MessageSquare size={14} className="text-blue-600" />
                  </Link>
                  {/* Action */}
                  <Link
                    to={`/admin/projects/${p._id}`}
                    className="btn btn-secondary btn-sm opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ArrowRight size={14} />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
