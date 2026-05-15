import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, Save, Send, Lock, Clock, CheckCircle, AlertCircle,
  FileText, BookOpen, Hash, Loader2, History, X, RotateCcw,
  Sparkles, MessageSquare,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../lib/axios';
import useAuthStore from '../../store/authStore';
import { getSocket } from '../../lib/socket';
import { usePresence } from '../../hooks/usePresence';
import PresenceIndicator from '../../components/shared/PresenceIndicator';
import AISidebar from '../../components/ai/AISidebar';
import TipTapEditor from '../../components/editor/TipTapEditor';
import EditorFeedbackPanel from '../../components/shared/EditorFeedbackPanel';

const STATUS_CONFIG = {
  Draft:            { label: 'Draft',            color: '#64748b', bg: '#F1F5F9', icon: FileText,    locked: false },
  PendingReview:    { label: 'Pending Review',   color: '#f59e0b', bg: '#FFFBEB', icon: Clock,       locked: true  },
  ChangesRequested: { label: 'Changes Requested',color: '#ef4444', bg: '#FEF2F2', icon: AlertCircle, locked: false },
  Approved:         { label: 'Approved',         color: '#10b981', bg: '#F0FDF4', icon: CheckCircle, locked: true  },
  EditorRevision:   { label: 'Editor Revision',  color: '#8b5cf6', bg: '#F5F3FF', icon: FileText,    locked: false },
};

/* ── VERSION HISTORY PANEL ── */
function VersionPanel({ manuscriptId, onRestore, onClose }) {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState(null);

  useEffect(() => {
    api.get(`/versions?manuscriptId=${manuscriptId}`)
      .then(({ data }) => setVersions(data))
      .finally(() => setLoading(false));
  }, [manuscriptId]);

  const restore = async (versionId, versionNum) => {
    if (!confirm(`Restore to Version ${versionNum}?`)) return;
    setRestoring(versionId);
    try {
      const { data } = await api.post(`/versions/${versionId}/restore`);
      toast.success(`Restored to v${versionNum}`);
      onRestore(data.manuscript.content);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Restore failed');
    } finally { setRestoring(null); }
  };

  return (
    <div style={{ width: 256, flexShrink: 0, background: '#fff', borderRight: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid #E2E8F0' }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 7 }}>
          <History size={14} color="#6366f1" /> Version History
        </span>
        <button onClick={onClose} style={{ padding: 4, border: 'none', background: 'none', cursor: 'pointer', color: '#94A3B8', borderRadius: 6 }}>
          <X size={14} />
        </button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
            <Loader2 size={20} color="#6366f1" style={{ animation: 'wspin 1s linear infinite' }} />
          </div>
        ) : versions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 12px', opacity: 0.4 }}>
            <History size={28} color="#94A3B8" style={{ margin: '0 auto 8px' }} />
            <p style={{ fontSize: 13, color: '#64748B' }}>No versions yet</p>
            <p style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>Versions are created on ≥5% change</p>
          </div>
        ) : (
          versions.map(v => (
            <div key={v._id} style={{ padding: 14, borderRadius: 10, marginBottom: 8, background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#6366f1' }}>v{v.versionNumber}</span>
                <span style={{ fontSize: 11, background: '#F1F5F9', color: '#64748B', padding: '2px 8px', borderRadius: 6 }}>{v.changePercent}%</span>
              </div>
              <p style={{ fontSize: 12, color: '#64748B' }}>{v.label}</p>
              <p style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{new Date(v.createdAt).toLocaleString()}</p>
              <div style={{ display: 'flex', gap: 10, marginTop: 4, fontSize: 11, color: '#94A3B8' }}>
                <span>{v.wordCount} words</span><span>·</span><span>{v.pageCount} pg</span>
              </div>
              <button onClick={() => restore(v._id, v.versionNumber)} disabled={restoring === v._id}
                style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 8, fontSize: 12, fontWeight: 600, color: '#6366f1', background: 'none', border: 'none', cursor: 'pointer' }}>
                {restoring === v._id
                  ? <Loader2 size={10} style={{ animation: 'wspin 1s linear infinite' }} />
                  : <RotateCcw size={10} />}
                Restore this version
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ── MAIN WORKSPACE ── */
export default function WritingWorkspace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [manuscript, setManuscript] = useState(null);
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [wordCount, setWordCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showVersions, setShowVersions] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [showAI, setShowAI] = useState(false);

  const debounceRef = useRef(null);
  const autoSaveRef = useRef(null);
  const hasChangesRef = useRef(false);
  const socket = getSocket();

  const { emitTypingStart } = usePresence(socket, manuscript?.project?._id, user, setOnlineUsers);

  useEffect(() => {
    api.get(`/manuscripts/${id}`)
      .then(({ data }) => {
        setManuscript(data);
        setContent(data.content || '');
        setPageCount(data.pageCount || 0);
        setWordCount(data.wordCount || 0);
        setLastSaved(data.lastSavedAt);
      })
      .catch(() => toast.error('Failed to load manuscript'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    autoSaveRef.current = setInterval(() => {
      if (hasChangesRef.current) saveDraft(content, 'Auto-save (30s)');
    }, 30000);
    return () => clearInterval(autoSaveRef.current);
  }, [content]);

  const saveDraft = useCallback(async (html, label = 'Manual save') => {
    setSaving(true);
    setLastSaved(new Date().toISOString());
    try {
      const { data } = await api.patch(`/manuscripts/${id}/save`, { content: html, label });
      setLastSaved(data.lastSavedAt);
      setPageCount(data.pageCount);
      setWordCount(data.wordCount);
      hasChangesRef.current = false;
    } catch (err) {
      if (err.response?.status !== 400) { toast.error('Auto-save failed'); setLastSaved(null); }
    } finally { setSaving(false); }
  }, [id]);

  const handleChange = (html) => {
    setContent(html);
    hasChangesRef.current = true;
    emitTypingStart();

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => saveDraft(html, 'Auto-save'), 3000);

    // Live word/page count from HTML
    const plain = html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
    const words = plain.trim().split(/\s+/).filter(Boolean).length;
    setWordCount(words);
    setPageCount(Math.ceil(words / 300));
  };

  const handleManualSave = () => {
    clearTimeout(debounceRef.current);
    saveDraft(content, 'Manual save');
    toast.success('Draft saved!');
  };

  const handleSubmit = async () => {
    const plain = content.replace(/<[^>]*>/g, '').trim();
    if (!plain) return toast.error('Write some content first');
    setSubmitting(true);
    try {
      await api.patch(`/manuscripts/${id}/save`, { content, label: 'Pre-submit save' });
      await api.patch(`/manuscripts/${id}/submit`);
      toast.success('📤 Submitted for review!');
      setManuscript(prev => ({ ...prev, status: 'PendingReview' }));
    } catch (err) { toast.error(err.response?.data?.message || 'Submit failed'); }
    finally { setSubmitting(false); }
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #E2E8F0', borderTopColor: '#2563EB', animation: 'wspin 1s linear infinite' }} />
    </div>
  );
  if (!manuscript) return null;

  const statusCfg = STATUS_CONFIG[manuscript.status] || STATUS_CONFIG.Draft;
  const StatusIcon = statusCfg.icon;
  const isLocked = statusCfg.locked;
  const discussionHref = manuscript.project?._id ? `/author/discussion/${manuscript.project._id}` : null;
  const targetPages = Math.ceil(
    (manuscript.project?.targetPages || 100) /
    Math.max(1, manuscript.project?.members?.filter(m => m.role === 'Author').length || 1)
  );
  const progressPct = Math.min(100, Math.round((pageCount / Math.max(1, targetPages)) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', margin: '-32px', background: '#F8FAFC', fontFamily: 'Inter,sans-serif' }}>

      {/* ── HEADER ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 28px', height: 68, borderBottom: '1px solid #E2E8F0',
        background: '#fff', flexShrink: 0, gap: 16,
      }}>
        {/* Left */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
          <button onClick={() => navigate(-1)} style={{ width: 38, height: 38, borderRadius: 10, border: '1.5px solid #E2E8F0', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <ArrowLeft size={17} color="#64748B" />
          </button>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 360 }}>{manuscript.chapterTitle}</p>
            <p style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>{manuscript.project?.title}</p>
          </div>
        </div>

        {/* Center: presence */}
        <PresenceIndicator users={onlineUsers.filter(u2 => u2._id !== user?._id)} />

        {/* Right */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <span style={{ fontSize: 13, color: '#94A3B8', display: 'flex', alignItems: 'center', gap: 5 }}>
            <Hash size={13} /> {wordCount.toLocaleString()}
          </span>
          <span style={{ fontSize: 13, color: '#94A3B8', display: 'flex', alignItems: 'center', gap: 5 }}>
            <BookOpen size={13} /> {pageCount} pg
          </span>
          {lastSaved && (
            <span style={{ fontSize: 13, color: '#94A3B8', display: 'flex', alignItems: 'center', gap: 5 }}>
              {saving ? <Loader2 size={13} color="#6366f1" style={{ animation: 'wspin 1s linear infinite' }} /> : <Clock size={13} />}
              {saving ? 'Saving…' : `Saved ${new Date(lastSaved).toLocaleTimeString()}`}
            </span>
          )}

          <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 99, background: statusCfg.bg, color: statusCfg.color }}>
            <StatusIcon size={11} /> {statusCfg.label}
          </span>

          <button onClick={() => setShowVersions(v => !v)} title="Version History"
            style={{ width: 38, height: 38, borderRadius: 10, border: '1.5px solid #E2E8F0', background: showVersions ? '#EFF6FF' : '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: showVersions ? '#2563EB' : '#64748B' }}>
            <History size={16} />
          </button>

          {discussionHref && (
            <Link to={discussionHref} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '0 14px', height: 40, borderRadius: 10, border: '1.5px solid #DBEAFE', background: '#EFF6FF', color: '#2563EB', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
              <MessageSquare size={15} /> Chat
            </Link>
          )}

          <button onClick={() => setShowAI(v => !v)} title="AI Writing Assistant"
            style={{ width: 38, height: 38, borderRadius: 10, border: '1.5px solid #E2E8F0', background: showAI ? '#F0FDF4' : '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: showAI ? '#10b981' : '#64748B' }}>
            <Sparkles size={16} />
          </button>

          {!isLocked && (
            <>
              <button onClick={handleManualSave} disabled={saving}
                style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '0 18px', height: 40, borderRadius: 10, border: '1.5px solid #E2E8F0', background: '#fff', color: '#475569', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                {saving ? <Loader2 size={14} style={{ animation: 'wspin 1s linear infinite' }} /> : <Save size={14} />}
                Save Draft
              </button>
              <button onClick={handleSubmit} disabled={submitting}
                style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '0 22px', height: 40, borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#2563EB,#1D4ED8)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', boxShadow: '0 2px 10px rgba(37,99,235,0.3)' }}>
                {submitting ? <Loader2 size={14} style={{ animation: 'wspin 1s linear infinite' }} /> : <Send size={14} />}
                Submit for Review
              </button>
            </>
          )}

          {isLocked && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 16px', height: 40, borderRadius: 10, background: '#FFFBEB', color: '#D97706', fontSize: 13, fontWeight: 600 }}>
              <Lock size={13} /> {manuscript.status === 'Approved' ? 'Approved' : 'Under Review'}
            </span>
          )}
        </div>
      </div>

      {/* Changes Requested Banner */}
      {manuscript.status === 'ChangesRequested' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 28px', background: '#FEF2F2', borderBottom: '1px solid #FECACA', flexShrink: 0 }}>
          <AlertCircle size={15} color="#DC2626" />
          <p style={{ fontSize: 13, color: '#DC2626', fontWeight: 500 }}>
            Your editor requested changes. Review the feedback panel on the right, then revise and re-submit.
          </p>
        </div>
      )}

      {/* ── BODY ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* Version History Panel */}
        {showVersions && (
          <VersionPanel
            manuscriptId={id}
            onRestore={c => { setContent(c); hasChangesRef.current = true; setShowVersions(false); }}
            onClose={() => setShowVersions(false)}
          />
        )}

        {/* Left Info Panel */}
        {!showVersions && (
          <div style={{ width: 220, flexShrink: 0, background: '#fff', borderRight: '1px solid #E2E8F0', overflowY: 'auto' }}>
            <div style={{ padding: '20px 16px' }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>Chapter Info</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ padding: 14, background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                  <p style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500, marginBottom: 4 }}>Project</p>
                  <p style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', lineHeight: 1.4 }}>{manuscript.project?.title}</p>
                </div>
                <div style={{ padding: 14, background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                  <p style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500, marginBottom: 8 }}>Progress</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12 }}>
                    <span style={{ color: '#64748B' }}>Words</span>
                    <span style={{ fontWeight: 700, color: '#0F172A' }}>{wordCount.toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 12 }}>
                    <span style={{ color: '#64748B' }}>Pages</span>
                    <span style={{ fontWeight: 700, color: '#0F172A' }}>{pageCount} / {targetPages}</span>
                  </div>
                  <div style={{ height: 6, background: '#E2E8F0', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', borderRadius: 4, background: 'linear-gradient(90deg,#2563EB,#3B82F6)', width: `${progressPct}%`, transition: 'width 0.5s' }} />
                  </div>
                  <p style={{ fontSize: 11, color: '#94A3B8', marginTop: 6, textAlign: 'right' }}>{progressPct}% of target</p>
                </div>
                {lastSaved && (
                  <div style={{ padding: 14, background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                    <p style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500, marginBottom: 4 }}>Last Saved</p>
                    <p style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>{new Date(lastSaved).toLocaleTimeString()}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Editor Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '32px 40px', background: '#FAFAFA', minWidth: 0 }}>
          <div style={{ maxWidth: 820, margin: '0 auto' }}>
            {/* Chapter card */}
            <div style={{ padding: '18px 22px', background: '#fff', borderRadius: 12, border: '1px solid #E2E8F0', marginBottom: 24, display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <BookOpen size={16} color="#2563EB" style={{ marginTop: 3, flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: 15, fontWeight: 700, color: '#0F172A' }}>{manuscript.chapterTitle}</p>
                {manuscript.chapterDescription && (
                  <p style={{ fontSize: 13, color: '#64748B', marginTop: 4, fontStyle: 'italic' }}>{manuscript.chapterDescription}</p>
                )}
              </div>
            </div>

            {/* TipTap Editor */}
            <TipTapEditor
              content={content}
              onChange={handleChange}
              readOnly={isLocked}
              placeholder="Begin writing your chapter here…"
            />

            {/* Progress bar */}
            <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontSize: 12, color: '#94A3B8', flexShrink: 0 }}>
                {wordCount.toLocaleString()} words · {pageCount} pages
              </span>
              <div style={{ flex: 1, height: 4, borderRadius: 4, background: '#E2E8F0', overflow: 'hidden' }}>
                <div style={{ height: '100%', borderRadius: 4, background: 'linear-gradient(90deg,#2563EB,#3B82F6)', width: `${progressPct}%`, transition: 'width 0.5s' }} />
              </div>
              <span style={{ fontSize: 12, color: '#94A3B8', flexShrink: 0 }}>~{targetPages} pg target</span>
            </div>
          </div>
        </div>

        {/* Right: Editor Feedback Panel — shown when ChangesRequested */}
        {manuscript.status === 'ChangesRequested' && (
          <div style={{
            width: 320, flexShrink: 0, background: '#fff',
            borderLeft: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column',
            overflowY: 'auto',
          }}>
            {/* Panel header */}
            <div style={{ padding: '14px 20px', borderBottom: '1px solid #E2E8F0', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#DC2626' }} />
                <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>Editor Feedback</span>
              </div>
              <p style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>
                Address all comments below, then resubmit.
              </p>
            </div>
            <EditorFeedbackPanel
              manuscriptId={id}
              editorName={manuscript.assignedEditor?.name}
            />
          </div>
        )}
      </div>

      {showAI && <AISidebar onClose={() => setShowAI(false)} />}

      <style>{`@keyframes wspin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );
}
