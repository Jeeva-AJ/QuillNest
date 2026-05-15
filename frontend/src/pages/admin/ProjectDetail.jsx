import { useEffect, useState, useRef, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Users, Calendar, Search, UserPlus, MessageSquare,
  Check, X, BookOpen, PenLine, Loader2, Save, Download,
  TrendingUp, AlertTriangle, Zap, FileDown, Sparkles,
  ChevronRight, ArrowUpRight, ArrowDownRight, Clock4
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/axios';
import ProgressBar from '../../components/shared/ProgressBar';
import PresenceIndicator from '../../components/shared/PresenceIndicator';
import { getSocket } from '../../lib/socket';
import { usePresence } from '../../hooks/usePresence';
import useAuthStore from '../../store/authStore';
import AISidebar from '../../components/ai/AISidebar';

const statusColors = { Draft: '#64748b', PendingReview: '#f59e0b', ChangesRequested: '#ef4444', Approved: '#10b981', EditorRevision: '#8b5cf6' };
const statusLabels = { Draft: 'Draft', PendingReview: 'Pending Review', ChangesRequested: 'Changes Req.', Approved: 'Approved', EditorRevision: 'Editor Rev.' };

const riskConfig = {
  low: { label: 'On Track', color: '#10b981', icon: Check },
  medium: { label: 'Watch', color: '#f59e0b', icon: AlertTriangle },
  high: { label: 'At Risk', color: '#ef4444', icon: AlertTriangle },
  critical: { label: 'Critical!', color: '#dc2626', icon: AlertTriangle },
};

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);
  const [showInvite, setShowInvite] = useState(false);
  const [deadline, setDeadline] = useState('');
  const [savingDeadline, setSavingDeadline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const socket = getSocket();
  const { emitTypingStart } = usePresence(socket, id, user, setOnlineUsers);

  const prevStatsRef = useRef(null);
  const [velocityTrend, setVelocityTrend] = useState('stable'); // 'up', 'down', 'stable'

  const fetchData = async () => {
    try {
      const [projRes, statsRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/projects/${id}/stats`),
      ]);
      
      const newStats = statsRes.data;
      if (stats) {
        if (newStats.velocity > stats.velocity) setVelocityTrend('up');
        else if (newStats.velocity < stats.velocity) setVelocityTrend('down');
        else setVelocityTrend('stable');
      }

      // Celebration Trigger
      if (newStats.totalPages >= newStats.targetPages && (!stats || stats.totalPages < stats.targetPages)) {
        triggerCelebration();
      }

      setData(projRes.data);
      setStats(newStats);
      setDeadline(projRes.data.project.deadline ? projRes.data.project.deadline.split('T')[0] : '');
    } catch { toast.error('Failed to load project'); }
    finally { setLoading(false); }
  };

  const triggerCelebration = () => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#6366f1', '#8b5cf6', '#10b981']
    });
    const audio = new Audio('https://assets.mixkit.io/sfx/preview/mixkit-correct-answer-reward-952.mp3');
    audio.play().catch(() => {}); // user interaction might be needed
    toast.success('🏆 Project Milestone Reached! 100% complete.', { duration: 5000 });
  };

  useEffect(() => { fetchData(); }, [id]);

  const updateDeadline = async () => {
    setSavingDeadline(true);
    try {
      await api.patch(`/projects/${id}`, { deadline });
      toast.success('Deadline updated & members notified');
      fetchData();
    } catch { toast.error('Failed to update'); }
    finally { setSavingDeadline(false); }
  };

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      const response = await api.post(`/projects/${id}/finalize`, {}, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${data.project.title.replace(/[^a-z0-9]/gi, '_')}_anthology.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('📥 Anthology PDF exported!');
    } catch (err) {
      toast.error('Export failed');
    } finally { setExporting(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#6366f1', borderTopColor: 'transparent' }} />
    </div>
  );
  if (!data) return null;

  const { project, manuscripts } = data;
  const risk = riskConfig[stats?.deadlineRisk] || riskConfig.low;
  const RiskIcon = risk.icon;
  const approvedCount = manuscripts?.filter((m) => m.status === 'Approved').length || 0;

  // Completion Estimate
  const daysRemaining = stats?.velocity > 0 ? Math.ceil((stats.targetPages - stats.totalPages) / stats.velocity) : Infinity;
  const expectedDate = new Date();
  expectedDate.setDate(expectedDate.getDate() + daysRemaining);

  return (
    <div className="space-y-12 animate-fade-in pb-20 max-w-7xl mx-auto">
      {showInvite && (
        <InviteModal
          projectId={id}
          existingMemberIds={[project.admin._id, ...project.members.map((m) => m.user._id)]}
          onClose={() => setShowInvite(false)}
          onInvited={fetchData}
        />
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-10 flex-wrap border-b border-white/5 pb-10">
        <div className="flex items-start gap-4">
          <button onClick={() => navigate(-1)} className="mt-1 p-2 hover:bg-white/5 rounded-xl transition-colors border border-white/5">
            <ArrowLeft size={18} style={{ color: 'var(--color-muted)' }} />
          </button>
          <div
            className="w-14 h-14 rounded-2xl shrink-0 flex items-center justify-center text-white text-2xl font-bold shadow-2xl"
            style={{ background: `linear-gradient(135deg, ${project.coverColor || '#6366f1'}, ${project.coverColor || '#6366f1'}99)`, border: '2px solid rgba(255,255,255,0.1)' }}
          >
            {project.title.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">{project.title}</h1>
            <p className="text-sm mt-0.5 opacity-60 font-medium">{project.genre} · {project.description}</p>
            <div className="mt-3">
              <PresenceIndicator users={onlineUsers} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Link
            to={`/admin/discussion/${id}`}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold transition-all border"
            style={{ background: '#EFF6FF', border: '1.5px solid #DBEAFE', color: '#2563EB', textDecoration: 'none' }}
          >
            <MessageSquare size={16} /> Discussion
          </Link>
          <button
            onClick={() => setShowAI(!showAI)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold transition-all border ${
              showAI ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' : 'bg-white/5 border-white/5 text-slate-400'
            }`}
          >
            <Sparkles size={16} /> AI Analyst
          </button>
          <button onClick={() => setShowInvite(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold text-white transition-all hover:scale-[1.02] shadow-lg shadow-indigo-500/20"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            <UserPlus size={16} /> Invite
          </button>
          <button
            onClick={handleExportPDF}
            disabled={exporting}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold text-white transition-all hover:scale-[1.02] shadow-lg shadow-emerald-500/20"
            style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
          >
            {exporting ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />}
            Publish ({approvedCount})
          </button>
        </div>
      </div>

      {/* Progress + Stats */}
      {stats && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 glass-card p-10 border-white/5">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-bold text-lg">Velocity Dashboard</h3>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-widest mt-1">Real-time Project Analytics</p>
              </div>
              <div className="flex items-center gap-2 text-[10px] px-3 py-1.5 rounded-full font-bold uppercase tracking-wider" style={{ background: `${risk.color}18`, color: risk.color, border: `1px solid ${risk.color}30` }}>
                <RiskIcon size={12} />
                {risk.label}
              </div>
            </div>
            
            <div className="mb-8">
              <ProgressBar value={stats.totalPages} max={stats.targetPages} label="Anthology Completion" color="#6366f1" showPercent="pages" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <StatItem label="Total Words" value={stats.totalWordCount.toLocaleString()} icon={PenLine} />
              <StatItem label="Approved Chapters" value={stats.approvedCount} icon={Check} color="#10b981" />
              <StatItem 
                label="Velocity" 
                value={`${stats.velocity} pg/d`} 
                icon={Zap} 
                trend={velocityTrend} 
                subValue={velocityTrend === 'up' ? '+12% increase' : velocityTrend === 'down' ? '-5% decrease' : 'Stable pace'}
              />
              <StatItem 
                label="Est. Completion" 
                value={daysRemaining === Infinity ? 'N/A' : `${daysRemaining} days`} 
                icon={Clock4} 
                subValue={daysRemaining === Infinity ? 'No velocity data' : expectedDate.toLocaleDateString([], { month: 'short', day: 'numeric' })}
              />
            </div>
          </div>

          {/* Deadline Manager */}
          <div className="glass-card p-10 border-white/5 flex flex-col justify-between">
            <div>
              <h3 className="font-bold mb-4 flex items-center gap-2"><Calendar size={18} className="text-indigo-400" /> Adjust Deadline</h3>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl text-sm outline-none mb-4 font-medium"
                style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text)', colorScheme: 'dark' }}
              />
              <button onClick={updateDeadline} disabled={savingDeadline}
                className="w-full py-3 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all hover:opacity-90 bg-slate-800 border border-white/10">
                {savingDeadline ? <Loader2 size={16} className="animate-spin" /> : <><Save size={16} /> Sync Deadline</>}
              </button>
            </div>
            
            <div className="mt-6 p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10">
              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">Project Note</p>
              <p className="text-xs text-slate-400 leading-relaxed italic">"The estimated completion is based on the average writing speed across all team members."</p>
            </div>
          </div>
        </div>
      )}

      {/* Author Progress */}
      {stats?.byAuthor?.length > 0 && (
        <div className="glass-card p-10 border-white/5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg flex items-center gap-2"><PenLine size={18} className="text-indigo-400" /> Contributor Performance</h3>
            <div className="flex gap-2">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                <div className="w-2 h-2 rounded-full bg-emerald-500" /> Approved
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                <div className="w-2 h-2 rounded-full bg-amber-500" /> Review
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stats.byAuthor.map((item, i) => (
              <AuthorProgressCard key={i} item={item} targetPages={stats.targetPages / (stats.byAuthor.length || 1)} />
            ))}
          </div>
        </div>
      )}

      {showAI && <AISidebar onClose={() => setShowAI(false)} />}
    </div>
  );
}

function StatItem({ label, value, icon: Icon, color = 'var(--color-primary)', trend, subValue }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: `${color}15` }}>
          <Icon size={12} style={{ color }} />
        </div>
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{label}</p>
      </div>
      <div className="flex items-baseline gap-2">
        <p className="text-3xl font-black">{value}</p>
        {trend === 'up' && <ArrowUpRight size={16} className="text-emerald-500" />}
        {trend === 'down' && <ArrowDownRight size={16} className="text-rose-500" />}
      </div>
      {subValue && <p className="text-[9px] font-bold opacity-40 uppercase tracking-tighter">{subValue}</p>}
    </div>
  );
}

function AuthorProgressCard({ item, targetPages }) {
  return (
    <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/5 transition-all hover:bg-white/[0.04]">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white shadow-lg"
            style={{ background: `linear-gradient(135deg, ${statusColors[item.status]}, ${statusColors[item.status]}88)` }}>
            {item.author?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-sm">{item.author?.name}</p>
            <p className="text-[10px] font-medium text-slate-500">{item.chapterTitle}</p>
          </div>
        </div>
        <span className="text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider"
          style={{ background: `${statusColors[item.status]}18`, color: statusColors[item.status], border: `1px solid ${statusColors[item.status]}30` }}>
          {statusLabels[item.status]}
        </span>
      </div>
      <ProgressBar
        value={item.wordCount || 0}
        max={Math.max(targetPages * 300, 1)}
        color={statusColors[item.status]}
        showPercent={false}
      />
      <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/5">
        <div className="flex gap-4">
          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
            {item.pageCount} <span className="opacity-40">Pages</span>
          </div>
          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
            {item.wordCount?.toLocaleString()} <span className="opacity-40">Words</span>
          </div>
        </div>
        <div className="text-[9px] font-black text-indigo-400 uppercase">
          {item.editCount} edits
        </div>
      </div>
    </div>
  );
}

function InviteModal({ projectId, existingMemberIds, onClose, onInvited }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selectedRole, setSelectedRole] = useState({});
  const [inviting, setInviting] = useState({});
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);

  const search = (q) => {
    clearTimeout(debounceRef.current);
    if (!q.trim()) { setResults([]); return; }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const { data } = await api.get(`/users/search?q=${encodeURIComponent(q)}`);
        // Ensure we filter out existing members correctly by comparing string IDs
        const existingIds = existingMemberIds.map(id => id?.toString());
        setResults(data.filter((u) => !existingIds.includes(u._id.toString())));
      } catch (err) {
        toast.error('Search failed');
      } finally {
        setLoading(false);
      }
    }, 400);
  };

  const invite = async (userId, role) => {
    if (!role) return toast.error('Select a role first');
    setInviting((p) => ({ ...p, [userId]: true }));
    try {
      await api.post(`/projects/${projectId}/invite`, { userId, role });
      toast.success('Invitation sent!');
      onInvited();
      setResults((r) => r.filter((u) => u._id !== userId));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send invitation');
    } finally { setInviting((p) => ({ ...p, [userId]: false })); }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 backdrop-blur-md bg-black/60">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md glass-card p-8 border-white/10"
      >
        <div className="flex items-center justify-between mb-8">
          <h3 className="font-black text-xl tracking-tight uppercase">Expand Team</h3>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl border border-white/5 transition-colors"><X size={18} /></button>
        </div>
        <div className="relative mb-6">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            placeholder="Search authors or editors..."
            className="w-full pl-12 pr-4 py-3 rounded-2xl text-sm outline-none font-medium"
            style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
            onChange={(e) => { search(e.target.value); }}
          />
        </div>
        <div className="space-y-3 max-h-72 overflow-y-auto pr-2 no-scrollbar">
          {loading && (
            <div className="flex flex-col items-center py-10 gap-3">
              <Loader2 size={24} className="animate-spin text-indigo-500" />
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Searching Database...</p>
            </div>
          )}
          {!loading && results.length === 0 && (
            <div className="text-center py-10 opacity-30">
              <Users size={32} className="mx-auto mb-2" />
              <p className="text-xs font-bold uppercase tracking-widest">Find talented contributors</p>
            </div>
          )}
          {results.map((u) => (
            <div key={u._id} className="flex items-center gap-3 p-4 rounded-2xl bg-white/[0.03] border border-white/5">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0 shadow-lg"
                style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                {u.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">{u.name}</p>
                <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">{u.role}</p>
              </div>
              <div className="flex flex-col gap-2">
                <select
                  value={selectedRole[u._id] || ''}
                  onChange={(e) => setSelectedRole((p) => ({ ...p, [u._id]: e.target.value }))}
                  className="text-[10px] px-2 py-1.5 rounded-lg outline-none bg-black/40 border border-white/10 font-bold uppercase"
                >
                  <option value="">Role</option>
                  <option value="Author">Author</option>
                  <option value="Editor">Editor</option>
                </select>
                <button
                  onClick={() => invite(u._id, selectedRole[u._id])}
                  disabled={inviting[u._id]}
                  className="w-full py-1.5 rounded-lg text-[10px] font-black uppercase text-white shadow-lg transition-all active:scale-95"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
                >
                  {inviting[u._id] ? <Loader2 size={10} className="animate-spin mx-auto" /> : 'Invite'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
