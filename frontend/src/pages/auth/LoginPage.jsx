import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PenLine, Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useAuthStore from '../../store/authStore';

const FEATURES = [
  'Real-time collaborative writing',
  'Role-based editorial workflows',
  'AI writing assistant (Groq Llama3)',
  'Version history & autosave',
  'Live presence & team chat',
];

export default function LoginPage() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const { login }               = useAuthStore();
  const navigate                = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success('Welcome back!');
      if (user?.role === 'Admin')       navigate('/admin/dashboard');
      else if (user?.role === 'Editor') navigate('/editor/dashboard');
      else                              navigate('/author/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: 'Inter, sans-serif' }}>

      {/* ── LEFT PANEL ── */}
      <div style={{
        width: 480, flexShrink: 0, display: 'none',
        flexDirection: 'column', padding: '48px',
        background: 'linear-gradient(145deg, #0F172A 0%, #1E293B 50%, #0F172A 100%)',
        position: 'relative', overflow: 'hidden',
      }} className="lg-flex-col">
        {/* Decorative circles */}
        <div style={{ position: 'absolute', top: -80, right: -80, width: 300, height: 300, borderRadius: '50%', background: 'rgba(37,99,235,0.08)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -60, width: 240, height: 240, borderRadius: '50%', background: 'rgba(124,58,237,0.06)', pointerEvents: 'none' }} />

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 'auto' }}>
          <div style={{ width: 34, height: 34, backgroundColor: '#2563EB', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <PenLine size={17} color="#fff" />
          </div>
          <span style={{ fontSize: 18, fontWeight: 700, color: '#fff', letterSpacing: '-0.03em' }}>QuillNest</span>
        </div>

        {/* Quote block */}
        <div style={{ margin: 'auto 0' }}>
          {/* Mini dashboard preview */}
          <div style={{
            backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 12, padding: '16px 20px', marginBottom: 32,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10B981' }} />
              <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Live project · Vol. IV</span>
            </div>
            {[{ label: 'Chapters', pct: 72 }, { label: 'Reviews', pct: 45 }, { label: 'Approved', pct: 31 }].map(item => (
              <div key={item.label} style={{ marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 11, color: '#64748B' }}>{item.label}</span>
                  <span style={{ fontSize: 11, color: '#2563EB', fontWeight: 600 }}>{item.pct}%</span>
                </div>
                <div style={{ height: 4, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 99 }}>
                  <div style={{ width: `${item.pct}%`, height: '100%', borderRadius: 99, backgroundColor: '#2563EB' }} />
                </div>
              </div>
            ))}
          </div>

          <blockquote style={{ fontSize: 22, fontWeight: 600, color: '#fff', lineHeight: 1.45, letterSpacing: '-0.02em', marginBottom: 24 }}>
            "The platform that finally makes collaborative anthology production feel professional."
          </blockquote>

          {/* Feature list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 32 }}>
            {FEATURES.map(f => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={14} color="#2563EB" />
                <span style={{ fontSize: 13, color: '#94A3B8' }}>{f}</span>
              </div>
            ))}
          </div>

          {/* Attribution */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%', backgroundColor: '#2563EB',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 700, color: '#fff',
            }}>
              AJ
            </div>
            <div>
              <p style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 2 }}>AJ</p>
              <p style={{ fontSize: 12, color: '#64748B' }}>Lead Author, anthology vol. IV</p>
            </div>
          </div>
        </div>

        <p style={{ fontSize: 12, color: '#334155', marginTop: 'auto' }}>© 2026 QuillNest, Inc. All rights reserved.</p>
      </div>

      {/* ── RIGHT PANEL (FORM) ── */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#fff' }}>
        <div style={{ width: '100%', maxWidth: 400 }}>

          {/* Mobile logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 32 }}>
            <div style={{ width: 28, height: 28, backgroundColor: '#2563EB', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <PenLine size={14} color="#fff" />
            </div>
            <span style={{ fontSize: 16, fontWeight: 700, color: '#0F172A' }}>QuillNest</span>
          </div>

          <h2 style={{ fontSize: 28, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.025em', marginBottom: 6 }}>
            Sign in to your account
          </h2>
          <p style={{ fontSize: 15, color: '#64748B', marginBottom: 32 }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#2563EB', fontWeight: 500, textDecoration: 'none' }}>
              Create one
            </Link>
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Email */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#334155', marginBottom: 6 }}>
                Email address
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                  <Mail size={16} color="#94A3B8" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  style={{
                    width: '100%', height: 48, paddingLeft: 40, paddingRight: 16,
                    borderRadius: 10, border: '1.5px solid #CBD5E1',
                    fontSize: 14, color: '#0F172A', outline: 'none',
                    fontFamily: 'Inter, sans-serif', boxSizing: 'border-box',
                    transition: 'border-color 0.15s',
                  }}
                  onFocus={e => e.target.style.borderColor = '#2563EB'}
                  onBlur={e => e.target.style.borderColor = '#CBD5E1'}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#334155' }}>Password</label>
                <a href="#" style={{ fontSize: 13, color: '#2563EB', textDecoration: 'none' }}>Forgot password?</a>
              </div>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                  <Lock size={16} color="#94A3B8" />
                </div>
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  style={{
                    width: '100%', height: 48, paddingLeft: 40, paddingRight: 44,
                    borderRadius: 10, border: '1.5px solid #CBD5E1',
                    fontSize: 14, color: '#0F172A', outline: 'none',
                    fontFamily: 'Inter, sans-serif', boxSizing: 'border-box',
                    transition: 'border-color 0.15s',
                  }}
                  onFocus={e => e.target.style.borderColor = '#2563EB'}
                  onBlur={e => e.target.style.borderColor = '#CBD5E1'}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex', padding: 0 }}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading || !email || !password}
              style={{
                width: '100%', height: 48, borderRadius: 10, border: 'none',
                backgroundColor: loading || !email || !password ? '#93C5FD' : '#2563EB',
                color: '#fff', fontSize: 15, fontWeight: 600,
                cursor: loading || !email || !password ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                transition: 'background-color 0.15s, transform 0.1s',
                fontFamily: 'Inter, sans-serif',
              }}
              onMouseEnter={e => { if (!loading && email && password) e.currentTarget.style.backgroundColor = '#1D4ED8'; }}
              onMouseLeave={e => { if (!loading && email && password) e.currentTarget.style.backgroundColor = '#2563EB'; }}
            >
              {loading
                ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Signing in…</>
                : <>Sign in <ArrowRight size={15} /></>
              }
            </button>
          </form>

          <div style={{ marginTop: 32, paddingTop: 24, borderTop: '1px solid #F1F5F9', textAlign: 'center' }}>
            <p style={{ fontSize: 13, color: '#94A3B8' }}>
              By signing in, you agree to our{' '}
              <a href="#" style={{ color: '#64748B', textDecoration: 'underline' }}>Terms</a>{' '}
              and{' '}
              <a href="#" style={{ color: '#64748B', textDecoration: 'underline' }}>Privacy Policy</a>.
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @media (min-width: 1024px) { .lg-flex-col { display: flex !important; } }
      `}</style>
    </div>
  );
}