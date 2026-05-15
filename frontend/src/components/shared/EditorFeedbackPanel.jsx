import { useEffect, useState } from 'react';
import { MessageSquare, CheckCheck, AlertCircle, Clock, User, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../../lib/axios';

const HIGHLIGHT_MAP = {
  '#fca5a5': { bg: '#FEF2F2', border: '#FECACA', text: '#DC2626', label: 'Changes Requested' },
  '#fef08a': { bg: '#FFFBEB', border: '#FDE68A', text: '#92400E', label: 'Note' },
  '#86efac': { bg: '#F0FDF4', border: '#BBF7D0', text: '#15803D', label: 'Suggestion' },
  '#93c5fd': { bg: '#EFF6FF', border: '#BFDBFE', text: '#1D4ED8', label: 'Question' },
  '#f9a8d4': { bg: '#FDF2F8', border: '#F5D0FE', text: '#86198F', label: 'Style' },
};

function getStyle(color) {
  return HIGHLIGHT_MAP[color] || HIGHLIGHT_MAP['#fef08a'];
}

export default function EditorFeedbackPanel({ manuscriptId, editorName }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedIds, setExpandedIds] = useState(new Set());

  useEffect(() => {
    if (!manuscriptId) return;
    api.get(`/comments?manuscriptId=${manuscriptId}`)
      .then(({ data }) => setComments(data))
      .finally(() => setLoading(false));
  }, [manuscriptId]);

  const toggleExpand = (id) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // Separate change-request overall feedback from inline comments
  const changeRequestNotes = comments.filter(c => c.isChangeRequest);
  const inlineComments     = comments.filter(c => !c.isChangeRequest);
  const unresolvedInline   = inlineComments.filter(c => !c.resolved);
  const resolvedInline     = inlineComments.filter(c => c.resolved);

  if (loading) return (
    <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>
      Loading editor feedback…
    </div>
  );

  if (comments.length === 0) return (
    <div style={{ padding: '32px 24px', textAlign: 'center' }}>
      <MessageSquare size={32} color="#CBD5E1" style={{ margin: '0 auto 12px' }} />
      <p style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 4 }}>No editor feedback yet</p>
      <p style={{ fontSize: 13, color: '#94A3B8' }}>Comments and review notes will appear here after your editor reviews your chapter.</p>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>

      {/* ── OVERALL FEEDBACK (Change Request Notes) ── */}
      {changeRequestNotes.length > 0 && (
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <AlertCircle size={15} color="#DC2626" />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#DC2626' }}>
              Overall Review Feedback
            </span>
          </div>
          {changeRequestNotes.map(note => (
            <div key={note._id} style={{
              padding: '14px 16px', borderRadius: 10,
              background: '#FEF2F2', border: '1.5px solid #FECACA',
              marginBottom: 10,
            }}>
              <p style={{ fontSize: 14, color: '#7F1D1D', lineHeight: 1.7, fontWeight: 500 }}>
                {note.body}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 10, fontSize: 12, color: '#94A3B8' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <User size={11} /> {note.editor?.name || editorName || 'Editor'}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Clock size={11} /> {new Date(note.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── INLINE COMMENTS ── */}
      {unresolvedInline.length > 0 && (
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <MessageSquare size={14} color="#2563EB" />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>
              Inline Comments ({unresolvedInline.length})
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {unresolvedInline.map(comment => {
              const s = getStyle(comment.highlightColor);
              const expanded = expandedIds.has(comment._id);
              const isLong = comment.body.length > 120;
              return (
                <div key={comment._id} style={{
                  padding: '12px 14px', borderRadius: 10,
                  background: s.bg, border: `1.5px solid ${s.border}`,
                  borderLeft: `4px solid ${s.border}`,
                }}>
                  {/* Anchor text (quoted passage) */}
                  {comment.anchorText && (
                    <p style={{
                      fontSize: 12, fontStyle: 'italic', color: s.text,
                      background: `${s.border}60`, padding: '4px 10px',
                      borderRadius: 6, marginBottom: 8, lineHeight: 1.5,
                    }}>
                      "{comment.anchorText}"
                    </p>
                  )}
                  {/* Comment body */}
                  <p style={{ fontSize: 13, color: '#0F172A', lineHeight: 1.7 }}>
                    {isLong && !expanded
                      ? `${comment.body.slice(0, 120)}…`
                      : comment.body}
                  </p>
                  {isLong && (
                    <button
                      onClick={() => toggleExpand(comment._id)}
                      style={{ fontSize: 12, color: s.text, background: 'none', border: 'none', cursor: 'pointer', padding: '2px 0', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                      {expanded ? <><ChevronUp size={11} /> Show less</> : <><ChevronDown size={11} /> Read more</>}
                    </button>
                  )}
                  {/* Meta */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 11, color: '#94A3B8' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <User size={10} /> {comment.editor?.name || 'Editor'}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={10} /> {new Date(comment.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 99, background: s.border, color: s.text, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {s.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── RESOLVED ── */}
      {resolvedInline.length > 0 && (
        <div style={{ padding: '12px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <CheckCheck size={14} color="#16A34A" />
            <span style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Resolved ({resolvedInline.length})
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {resolvedInline.map(comment => (
              <div key={comment._id} style={{ padding: '10px 12px', borderRadius: 8, background: '#F8FAFC', border: '1px solid #E2E8F0', opacity: 0.6 }}>
                <p style={{ fontSize: 12, color: '#64748B', textDecoration: 'line-through' }}>{comment.body}</p>
                <p style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>
                  Resolved · {comment.editor?.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
