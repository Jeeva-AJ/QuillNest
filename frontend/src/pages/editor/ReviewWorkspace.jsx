import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, MessageSquare, Check, XCircle, Edit3,
  Loader2, BookOpen, Hash, Clock,
  Plus, Trash2, CheckCheck, Sparkles, FileText,
  AlertCircle, User, Calendar, MessageCircle, X
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../lib/axios';
import useAuthStore from '../../store/authStore';
import AISidebar from '../../components/ai/AISidebar';

const statusConfig = {
  Draft:            { label: 'Draft',            color: '#64748b', bg: '#F1F5F9' },
  PendingReview:    { label: 'Pending Review',   color: '#f59e0b', bg: '#FFFBEB' },
  ChangesRequested: { label: 'Changes Requested',color: '#ef4444', bg: '#FEF2F2' },
  Approved:         { label: 'Approved',         color: '#10b981', bg: '#F0FDF4' },
  EditorRevision:   { label: 'Editor Revision',  color: '#8b5cf6', bg: '#F5F3FF' },
};

/* ─── COMMENT PANEL ─── */
function CommentPanel({ manuscriptId }) {
  const { user } = useAuthStore();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState({ body: '', anchorText: '', highlightColor: '#fef08a' });
  const [submitting, setSubmitting] = useState(false);
  const COLORS = ['#fef08a', '#86efac', '#93c5fd', '#f9a8d4', '#fca5a5'];

  useEffect(() => {
    api.get(`/comments?manuscriptId=${manuscriptId}`)
      .then(({ data }) => setComments(data))
      .finally(() => setLoading(false));
  }, [manuscriptId]);

  const submitComment = async () => {
    if (!newComment.body.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/comments', {
        manuscriptId, body: newComment.body,
        anchorText: newComment.anchorText, highlightColor: newComment.highlightColor,
      });
      setComments(prev => [...prev, data]);
      setNewComment({ body: '', anchorText: '', highlightColor: '#fef08a' });
      toast.success('Comment added');
    } catch { toast.error('Failed to add comment'); }
    finally { setSubmitting(false); }
  };

  const toggleResolve = async (comment) => {
    try {
      const { data } = await api.patch(`/comments/${comment._id}/resolve`);
      setComments(prev => prev.map(c => c._id === data._id ? data : c));
    } catch { toast.error('Failed to update comment'); }
  };

  const deleteComment = async (id) => {
    try {
      await api.delete(`/comments/${id}`);
      setComments(prev => prev.filter(c => c._id !== id));
    } catch { toast.error('Failed to delete'); }
  };

  const open = comments.filter(c => !c.resolved);
  const resolved = comments.filter(c => c.resolved);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto' }}>
      {/* Add comment */}
      <div style={{ padding: '16px', borderBottom: '1px solid #E2E8F0', flexShrink: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 10 }}>Add Note</p>
        <input
          value={newComment.anchorText}
          onChange={e => setNewComment({ ...newComment, anchorText: e.target.value })}
          placeholder="Quote text (anchor)…"
          style={{
            width: '100%', padding: '8px 12px', borderRadius: 8, fontSize: 13,
            border: '1.5px solid #E2E8F0', outline: 'none', marginBottom: 8,
            background: '#F8FAFC', color: '#0F172A', boxSizing: 'border-box',
          }}
          onFocus={e => e.target.style.borderColor = '#2563EB'}
          onBlur={e => e.target.style.borderColor = '#E2E8F0'}
        />
        <textarea
          value={newComment.body}
          onChange={e => setNewComment({ ...newComment, body: e.target.value })}
          placeholder="Write editorial note…"
          rows={3}
          style={{
            width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 13,
            border: '1.5px solid #E2E8F0', outline: 'none', resize: 'none',
            background: '#F8FAFC', color: '#0F172A', lineHeight: 1.6, boxSizing: 'border-box',
          }}
          onFocus={e => e.target.style.borderColor = '#2563EB'}
          onBlur={e => e.target.style.borderColor = '#E2E8F0'}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
          <span style={{ fontSize: 12, color: '#64748B' }}>Highlight:</span>
          {COLORS.map(c => (
            <button key={c} onClick={() => setNewComment({ ...newComment, highlightColor: c })}
              style={{
                width: 20, height: 20, borderRadius: '50%', border: newComment.highlightColor === c ? '2px solid #2563EB' : '2px solid transparent',
                background: c, cursor: 'pointer', transition: 'transform 0.15s',
              }} />
          ))}
          <button onClick={submitComment} disabled={submitting || !newComment.body.trim()}
            style={{
              marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
              background: '#2563EB', color: '#fff', fontSize: 13, fontWeight: 600,
              opacity: !newComment.body.trim() ? 0.5 : 1,
            }}>
            {submitting ? <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> : <Plus size={12} />}
            Add
          </button>
        </div>
      </div>

      {/* Comments list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}>
            <Loader2 size={20} color="#2563EB" style={{ animation: 'spin 1s linear infinite' }} />
          </div>
        ) : open.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 0', opacity: 0.4 }}>
            <MessageCircle size={32} color="#94A3B8" style={{ margin: '0 auto 8px' }} />
            <p style={{ fontSize: 13, color: '#64748B' }}>No open comments</p>
          </div>
        ) : (
          open.map(comment => (
            <div key={comment._id} style={{
              padding: 12, borderRadius: 10, marginBottom: 10, background: '#F8FAFC',
              borderLeft: `3px solid ${comment.highlightColor}`, border: '1px solid #E2E8F0',
              borderLeftWidth: 3,
            }}>
              {comment.anchorText && (
                <p style={{ fontSize: 12, fontStyle: 'italic', padding: '4px 8px', borderRadius: 6, background: `${comment.highlightColor}40`, color: '#475569', marginBottom: 6 }}>
                  "{comment.anchorText}"
                </p>
              )}
              <p style={{ fontSize: 13, color: '#0F172A', lineHeight: 1.6 }}>{comment.body}</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                <span style={{ fontSize: 11, color: '#94A3B8' }}>
                  {comment.editor?.name} · {new Date(comment.createdAt).toLocaleDateString()}
                </span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button onClick={() => toggleResolve(comment)} title="Resolve"
                    style={{ padding: 4, borderRadius: 6, border: 'none', background: 'none', cursor: 'pointer', color: '#10b981' }}>
                    <CheckCheck size={14} />
                  </button>
                  {comment.editor?._id === user?._id && (
                    <button onClick={() => deleteComment(comment._id)} title="Delete"
                      style={{ padding: 4, borderRadius: 6, border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444' }}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        {resolved.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Resolved ({resolved.length})
            </p>
            {resolved.map(comment => (
              <div key={comment._id} style={{ padding: 10, borderRadius: 8, marginBottom: 6, background: '#F8FAFC', border: '1px solid #E2E8F0', opacity: 0.55 }}>
                <p style={{ fontSize: 12, textDecoration: 'line-through', color: '#94A3B8' }}>{comment.body}</p>
                <button onClick={() => toggleResolve(comment)} style={{ fontSize: 11, color: '#64748B', background: 'none', border: 'none', cursor: 'pointer', marginTop: 4 }}>
                  Unresolve
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── MAIN COMPONENT ─── */
export default function ReviewWorkspace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [manuscript, setManuscript] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actioning, setActioning] = useState(false);
  const [activePanel, setActivePanel] = useState('comments');
  const [showAI, setShowAI] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [overallFeedback, setOverallFeedback] = useState('');

  useEffect(() => {
    api.get(`/manuscripts/${id}`)
      .then(({ data }) => setManuscript(data))
      .catch(() => toast.error('Failed to load manuscript'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleRequestChanges = async () => {
    setActioning(true);
    setShowFeedbackModal(false);
    try {
      await api.patch(`/manuscripts/${id}/request-changes`, { overallFeedback });
      toast.success('Changes requested — author notified with your feedback');
      setManuscript(prev => ({ ...prev, status: 'ChangesRequested' }));
      setOverallFeedback('');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActioning(false); }
  };

  const handleApprove = async () => {
    setActioning(true);
    try {
      await api.patch(`/manuscripts/${id}/approve`);
      toast.success('✅ Chapter approved!');
      setManuscript(prev => ({ ...prev, status: 'Approved' }));
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActioning(false); }
  };

  const handleEditorRevision = async () => {
    setActioning(true);
    try {
      await api.patch(`/manuscripts/${id}/editor-revision`);
      toast.success('Editor revision mode enabled');
      setManuscript(prev => ({ ...prev, status: 'EditorRevision' }));
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActioning(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#2563EB', borderTopColor: 'transparent' }} />
    </div>
  );
  if (!manuscript) return null;

  const statusCfg = statusConfig[manuscript.status] || statusConfig.Draft;
  const canAct = manuscript.status === 'PendingReview';
  const discussionHref = manuscript.project?._id ? `/editor/discussion/${manuscript.project._id}` : null;

  // Feedback Modal
  const FeedbackModal = () => (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: '100%', maxWidth: 520, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#0F172A' }}>Request Changes</h3>
            <p style={{ fontSize: 13, color: '#64748B', marginTop: 4 }}>Your feedback will be visible to the author in their workspace.</p>
          </div>
          <button onClick={() => setShowFeedbackModal(false)} style={{ padding: 6, border: 'none', background: '#F1F5F9', borderRadius: 8, cursor: 'pointer' }}>
            <X size={16} color="#64748B" />
          </button>
        </div>
        <div style={{ marginBottom: 8 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', display: 'block', marginBottom: 8 }}>
            Overall Review Feedback <span style={{ color: '#94A3B8', fontWeight: 400 }}>(optional)</span>
          </label>
          <textarea
            value={overallFeedback}
            onChange={e => setOverallFeedback(e.target.value)}
            placeholder="e.g. The pacing in Act 2 needs work. Please expand the dialogue in section 3 and tighten the opening paragraph..."
            rows={5}
            style={{ width: '100%', padding: '12px 14px', borderRadius: 10, border: '1.5px solid #E2E8F0', fontSize: 14, lineHeight: 1.7, color: '#0F172A', resize: 'vertical', outline: 'none', boxSizing: 'border-box', fontFamily: 'Inter, sans-serif' }}
            onFocus={e => e.target.style.borderColor = '#2563EB'}
            onBlur={e => e.target.style.borderColor = '#E2E8F0'}
            autoFocus
          />
          <p style={{ fontSize: 12, color: '#94A3B8', marginTop: 6 }}>
            Your inline comments in the Comments panel will also be visible to the author.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button onClick={() => setShowFeedbackModal(false)}
            style={{ flex: 1, height: 44, borderRadius: 10, border: '1.5px solid #E2E8F0', background: '#fff', color: '#475569', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
            Cancel
          </button>
          <button onClick={handleRequestChanges} disabled={actioning}
            style={{ flex: 2, height: 44, borderRadius: 10, border: 'none', background: '#DC2626', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            {actioning ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <XCircle size={16} />}
            Send Request & Notify Author
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      margin: '-32px', background: '#F8FAFC', fontFamily: 'Inter, sans-serif',
    }}>

      {/* ── TOP HEADER ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 28px', height: 68, borderBottom: '1px solid #E2E8F0',
        background: '#fff', flexShrink: 0, gap: 16,
      }}>
        {/* Left: back + title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
          <button onClick={() => navigate(-1)} style={{
            width: 38, height: 38, borderRadius: 10, border: '1.5px solid #E2E8F0',
            background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <ArrowLeft size={17} color="#64748B" />
          </button>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <p style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 340 }}>
                {manuscript.chapterTitle}
              </p>
              <span style={{
                fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 99,
                background: statusCfg.bg, color: statusCfg.color, whiteSpace: 'nowrap',
                border: `1px solid ${statusCfg.color}30`,
              }}>
                {statusCfg.label}
              </span>
            </div>
            <p style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>
              by {manuscript.author?.name} · {manuscript.project?.title}
            </p>
          </div>
        </div>

        {/* Right: stats + actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <span style={{ fontSize: 13, color: '#94A3B8', display: 'flex', alignItems: 'center', gap: 5 }}>
            <Hash size={13} /> {manuscript.wordCount?.toLocaleString()} words
          </span>
          <span style={{ color: '#CBD5E1' }}>|</span>
          <span style={{ fontSize: 13, color: '#94A3B8', display: 'flex', alignItems: 'center', gap: 5 }}>
            <BookOpen size={13} /> {manuscript.pageCount} pages
          </span>

          {discussionHref && (
            <Link to={discussionHref} style={{
              display: 'flex', alignItems: 'center', gap: 7, padding: '0 16px', height: 40, borderRadius: 10,
              border: '1.5px solid #DBEAFE', background: '#EFF6FF', color: '#2563EB',
              fontSize: 13, fontWeight: 600, textDecoration: 'none', transition: 'all 0.15s',
            }}>
              <MessageSquare size={15} /> Discussion
            </Link>
          )}

          <button
            onClick={() => { setActivePanel('ai'); setShowAI(!showAI); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 7, padding: '0 16px', height: 40, borderRadius: 10,
              border: `1.5px solid ${showAI ? '#FDE68A' : '#E2E8F0'}`,
              background: showAI ? '#FFFBEB' : '#fff', color: showAI ? '#D97706' : '#64748B',
              fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
            }}>
            <Sparkles size={15} /> AI Assist
          </button>

          {canAct && (
            <>
              <button onClick={handleEditorRevision} disabled={actioning}
                style={{
                  display: 'flex', alignItems: 'center', gap: 7, padding: '0 16px', height: 40, borderRadius: 10,
                  border: '1.5px solid #DDD6FE', background: '#F5F3FF', color: '#7C3AED',
                  fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
                }}>
                <Edit3 size={15} /> Revise
              </button>
              <button onClick={() => setShowFeedbackModal(true)} disabled={actioning}
                style={{
                  display: 'flex', alignItems: 'center', gap: 7, padding: '0 18px', height: 40, borderRadius: 10,
                  border: '1.5px solid #FECACA', background: '#FEF2F2', color: '#DC2626',
                  fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
                }}>
                <XCircle size={15} /> Request Changes
              </button>
              <button onClick={handleApprove} disabled={actioning}
                style={{
                  display: 'flex', alignItems: 'center', gap: 7, padding: '0 22px', height: 40, borderRadius: 10,
                  border: 'none', background: '#16A34A', color: '#fff',
                  fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s',
                  boxShadow: '0 2px 10px rgba(22,163,74,0.3)',
                }}>
                {actioning ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <Check size={15} />}
                Approve
              </button>
            </>
          )}
          {manuscript.status === 'Approved' && (
            <span style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '0 16px', height: 40, borderRadius: 10,
              background: '#F0FDF4', color: '#16A34A', fontSize: 13, fontWeight: 600, border: '1px solid #BBF7D0',
            }}>
              <Check size={14} /> Approved
            </span>
          )}
        </div>
      </div>

      {/* ── BODY: 3-panel ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* LEFT SIDEBAR: manuscript info */}
        <div style={{
          width: 240, flexShrink: 0, background: '#fff', borderRight: '1px solid #E2E8F0',
          display: 'flex', flexDirection: 'column', overflowY: 'auto',
        }}>
          <div style={{ padding: '20px 16px' }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
              Review Details
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Author */}
              <div style={{ padding: 14, background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <p style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <User size={11} /> Author
                </p>
                <p style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{manuscript.author?.name}</p>
              </div>

              {/* Project */}
              <div style={{ padding: 14, background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <p style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <BookOpen size={11} /> Project
                </p>
                <p style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{manuscript.project?.title}</p>
              </div>

              {/* Stats */}
              <div style={{ padding: 14, background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <p style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Hash size={11} /> Stats
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 12, color: '#64748B' }}>Words</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>{manuscript.wordCount?.toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 12, color: '#64748B' }}>Pages</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>{manuscript.pageCount}</span>
                  </div>
                </div>
              </div>

              {/* Submitted */}
              {manuscript.submittedAt && (
                <div style={{ padding: 14, background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                  <p style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Calendar size={11} /> Submitted
                  </p>
                  <p style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                    {new Date(manuscript.submittedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* CENTER: manuscript content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '40px 48px', background: '#FAFAFA', minWidth: 0 }}>
          <div style={{ maxWidth: 780, margin: '0 auto' }}>
            {/* Chapter header */}
            <div style={{ marginBottom: 40, paddingBottom: 28, borderBottom: '2px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
                <div style={{ width: 4, height: 56, borderRadius: 4, background: '#2563EB', flexShrink: 0, marginTop: 4 }} />
                <div>
                  <h1 style={{ fontSize: 32, fontWeight: 800, color: '#0F172A', fontFamily: 'Georgia, serif', lineHeight: 1.2, marginBottom: 6 }}>
                    {manuscript.chapterTitle}
                  </h1>
                  {manuscript.chapterDescription && (
                    <p style={{ fontSize: 16, color: '#64748B', fontStyle: 'italic', lineHeight: 1.5 }}>
                      {manuscript.chapterDescription}
                    </p>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 13, color: '#94A3B8' }}>
                <span>by {manuscript.author?.name}</span>
                <span>·</span>
                <span>{manuscript.wordCount?.toLocaleString()} words</span>
                <span>·</span>
                <span>{manuscript.pageCount} pages</span>
                {manuscript.submittedAt && (
                  <>
                    <span>·</span>
                    <span>Submitted {new Date(manuscript.submittedAt).toLocaleDateString()}</span>
                  </>
                )}
              </div>
            </div>

            {/* Content */}
            {manuscript.content ? (
              <div
                style={{
                  fontFamily: 'Georgia, "Times New Roman", serif',
                  fontSize: 17, lineHeight: 2, color: '#1E293B',
                  userSelect: 'text', letterSpacing: '0.01em',
                }}
                dangerouslySetInnerHTML={{ __html: manuscript.content }}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '80px 0', opacity: 0.35 }}>
                <BookOpen size={52} color="#94A3B8" style={{ margin: '0 auto 16px' }} />
                <p style={{ fontSize: 16, color: '#64748B' }}>No content submitted yet</p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Comments */}
        <div style={{
          width: 300, flexShrink: 0, background: '#fff', borderLeft: '1px solid #E2E8F0',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
          {/* Panel tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid #E2E8F0', flexShrink: 0 }}>
            {[
              { key: 'comments', label: 'Comments', icon: MessageSquare },
            ].map(tab => (
              <button key={tab.key}
                style={{
                  flex: 1, padding: '14px 12px', border: 'none', cursor: 'pointer',
                  background: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  fontSize: 13, fontWeight: 600,
                  color: activePanel === tab.key ? '#2563EB' : '#64748B',
                  borderBottom: activePanel === tab.key ? '2px solid #2563EB' : '2px solid transparent',
                }}
                onClick={() => setActivePanel(tab.key)}>
                <tab.icon size={14} /> {tab.label}
              </button>
            ))}
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <CommentPanel manuscriptId={id} />
          </div>
        </div>
      </div>

      {showFeedbackModal && <FeedbackModal />}
      {showAI && <AISidebar onClose={() => setShowAI(false)} />}

      <style>{`
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .prose-review p { margin-bottom: 1.4em; }
        .prose-review h1,.prose-review h2,.prose-review h3 { margin: 1.8em 0 0.6em; font-family: Georgia, serif; }
      `}</style>
    </div>
  );
}
