import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Calendar, Target, Palette, Loader2, ArrowLeft, FileText, Info } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../lib/axios';

const COLORS = [
  { hex: '#2563EB', name: 'Blue' },
  { hex: '#7C3AED', name: 'Purple' },
  { hex: '#DB2777', name: 'Pink' },
  { hex: '#0891B2', name: 'Cyan' },
  { hex: '#16A34A', name: 'Green' },
  { hex: '#D97706', name: 'Amber' },
  { hex: '#DC2626', name: 'Red' },
  { hex: '#0F766E', name: 'Teal' },
];
const GENRES = ['General', 'Fiction', 'Non-Fiction', 'Mystery', 'Romance', 'Science Fiction', 'Fantasy', 'Horror', 'Biography', 'Poetry', 'Thriller', 'Drama'];

const fieldStyle = {
  width: '100%', height: 48, padding: '0 14px',
  borderRadius: 10, border: '1.5px solid #CBD5E1',
  fontSize: 14, color: '#0F172A', outline: 'none',
  fontFamily: 'Inter, sans-serif', boxSizing: 'border-box',
  backgroundColor: '#fff', transition: 'border-color 0.15s',
};

export default function ProjectCreate() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', description: '', deadline: '',
    targetPages: 100, genre: 'General', coverColor: '#2563EB',
  });
  const [loading, setLoading] = useState(false);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/projects', form);
      toast.success('Anthology created!');
      navigate(`/admin/projects/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create');
    } finally { setLoading(false); }
  };

  const selectedColor = COLORS.find(c => c.hex === form.coverColor) || COLORS[0];

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', fontFamily: 'Inter, sans-serif' }}>
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: '#64748B', background: 'none', border: 'none', cursor: 'pointer', marginBottom: 24, padding: 0 }}
      >
        <ArrowLeft size={16} /> Back to Dashboard
      </button>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BookOpen size={20} color="#2563EB" />
          </div>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.025em' }}>New Anthology</h1>
            <p style={{ fontSize: 14, color: '#64748B', marginTop: 2 }}>Create a collaborative anthology project</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: 16, padding: 32, marginBottom: 20 }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid #F1F5F9' }}>
            Project details
          </h2>

          {/* Title */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#334155', marginBottom: 6 }}>
              Anthology title <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <input
              required
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="e.g., Echoes of the Forgotten"
              style={fieldStyle}
              onFocus={e => e.target.style.borderColor = '#2563EB'}
              onBlur={e => e.target.style.borderColor = '#CBD5E1'}
            />
          </div>

          {/* Description */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#334155', marginBottom: 6 }}>
              Description
            </label>
            <textarea
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Describe the anthology theme, goals, and any contributor guidelines…"
              rows={4}
              style={{ ...fieldStyle, height: 'auto', padding: '12px 14px', resize: 'vertical', lineHeight: 1.55 }}
              onFocus={e => e.target.style.borderColor = '#2563EB'}
              onBlur={e => e.target.style.borderColor = '#CBD5E1'}
            />
          </div>

          {/* Genre + Target Pages */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#334155', marginBottom: 6 }}>Genre</label>
              <select
                value={form.genre}
                onChange={e => set('genre', e.target.value)}
                style={{ ...fieldStyle, cursor: 'pointer' }}
              >
                {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 500, color: '#334155', marginBottom: 6 }}>
                <Target size={13} color="#64748B" /> Target pages
              </label>
              <input
                type="number" min={10} max={2000}
                value={form.targetPages}
                onChange={e => set('targetPages', parseInt(e.target.value) || 100)}
                style={fieldStyle}
                onFocus={e => e.target.style.borderColor = '#2563EB'}
                onBlur={e => e.target.style.borderColor = '#CBD5E1'}
              />
            </div>
          </div>

          {/* Deadline */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 500, color: '#334155', marginBottom: 6 }}>
              <Calendar size={13} color="#64748B" /> Submission deadline <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 400 }}>(optional)</span>
            </label>
            <input
              type="date"
              value={form.deadline}
              onChange={e => set('deadline', e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              style={{ ...fieldStyle, colorScheme: 'light' }}
              onFocus={e => e.target.style.borderColor = '#2563EB'}
              onBlur={e => e.target.style.borderColor = '#CBD5E1'}
            />
          </div>

          {/* Cover color */}
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 500, color: '#334155', marginBottom: 10 }}>
              <Palette size={13} color="#64748B" /> Cover color
            </label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {COLORS.map(c => (
                <button
                  key={c.hex}
                  type="button"
                  title={c.name}
                  onClick={() => set('coverColor', c.hex)}
                  style={{
                    width: 38, height: 38, borderRadius: 10, border: 'none', cursor: 'pointer',
                    backgroundColor: c.hex,
                    outline: form.coverColor === c.hex ? `3px solid ${c.hex}` : 'none',
                    outlineOffset: 2,
                    transform: form.coverColor === c.hex ? 'scale(1.12)' : 'scale(1)',
                    transition: 'transform 0.15s, outline 0.1s',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Live Preview */}
        <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: 16, padding: 24, marginBottom: 20 }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 14 }}>Preview</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{
              width: 56, height: 56, borderRadius: 12, flexShrink: 0,
              backgroundColor: form.coverColor, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 24, fontWeight: 800, color: '#fff',
              boxShadow: `0 4px 12px ${form.coverColor}40`,
            }}>
              {form.title?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>{form.title || 'Anthology Title'}</p>
              <p style={{ fontSize: 13, color: '#64748B' }}>
                {form.genre} · {form.targetPages} page target
                {form.deadline && ` · Due ${new Date(form.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`}
              </p>
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || !form.title}
          style={{
            width: '100%', height: 52, borderRadius: 12, border: 'none',
            backgroundColor: loading || !form.title ? '#93C5FD' : '#2563EB',
            color: '#fff', fontSize: 15, fontWeight: 700,
            cursor: loading || !form.title ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            fontFamily: 'Inter, sans-serif', transition: 'background-color 0.15s',
          }}
          onMouseEnter={e => { if (!loading && form.title) e.currentTarget.style.backgroundColor = '#1D4ED8'; }}
          onMouseLeave={e => { if (!loading && form.title) e.currentTarget.style.backgroundColor = '#2563EB'; }}
        >
          {loading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <BookOpen size={18} />}
          {loading ? 'Creating anthology…' : 'Create anthology'}
        </button>
      </form>
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );
}
