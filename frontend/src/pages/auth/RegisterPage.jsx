import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PenLine, User, Mail, Lock, Eye, EyeOff, Loader2, CheckCircle2, ShieldCheck, PenSquare } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useAuthStore from '../../store/authStore';

/* ── Role definitions ─────────────────────────────────── */
const ROLES = [
  {
    id: 'Author',
    icon: PenSquare,
    label: 'Author',
    description: 'Write and contribute manuscript chapters to anthology projects.',
    perks: ['Accept chapter invitations', 'Write & edit manuscripts', 'AI writing assistant'],
    color: '#2563EB',
    bg: '#EFF6FF',
    border: '#BFDBFE',
  },
  {
    id: 'Editor',
    icon: CheckCircle2,
    label: 'Editor',
    description: 'Review, annotate, and approve author submissions across projects.',
    perks: ['Review submitted chapters', 'Leave editorial feedback', 'Approve/reject drafts'],
    color: '#16A34A',
    bg: '#F0FDF4',
    border: '#BBF7D0',
  },
  {
    id: 'Admin',
    icon: ShieldCheck,
    label: 'Admin',
    description: 'Create anthology projects and manage your full team of authors and editors.',
    perks: ['Create & manage projects', 'Invite team members', 'Full platform access'],
    color: '#7C3AED',
    bg: '#F5F3FF',
    border: '#DDD6FE',
  },
];

/* ── Component ────────────────────────────────────────── */
export default function RegisterPage() {
  const [step, setStep]         = useState(1);          // 1 = pick role, 2 = fill form
  const [role, setRole]         = useState('');
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const { register }            = useAuthStore();
  const navigate                = useNavigate();

  const selectedRole = ROLES.find(r => r.id === role);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register(name, email, password, role);
      toast.success(`Welcome to QuillNest, ${name.split(' ')[0]}!`);
      if (user?.role === 'Admin')        navigate('/admin/dashboard');
      else if (user?.role === 'Editor')  navigate('/editor/dashboard');
      else                               navigate('/author/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: 'Inter, sans-serif' }}>

      {/* ── LEFT PANEL ──────────────────────────────── */}
      <div style={{
        width: 460, flexShrink: 0, backgroundColor: '#0F172A',
        display: 'flex', flexDirection: 'column', padding: '40px 48px',
      }} className="hidden lg:flex">
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 'auto' }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8, backgroundColor: '#2563EB',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <PenLine size={16} color="#fff" />
          </div>
          <span style={{ fontSize: 17, fontWeight: 700, color: '#fff', letterSpacing: '-0.03em' }}>
            QuillNest
          </span>
        </div>

        {/* Dynamic content */}
        <div style={{ margin: 'auto 0' }}>
          {step === 1 ? (
            <div>
              <h2 style={{ fontSize: 28, fontWeight: 700, color: '#fff', letterSpacing: '-0.025em', lineHeight: 1.2, marginBottom: 16 }}>
                Join thousands of writers, editors and publishers.
              </h2>
              <p style={{ fontSize: 15, color: '#94A3B8', lineHeight: 1.65, marginBottom: 32 }}>
                Choose your role to get a workspace tailored exactly to how you collaborate.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {ROLES.map(r => (
                  <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 8, backgroundColor: r.bg,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                      <r.icon size={16} color={r.color} />
                    </div>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 600, color: '#F1F5F9' }}>{r.label}</p>
                      <p style={{ fontSize: 13, color: '#64748B' }}>{r.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
              {/* Show selected role summary */}
              <div style={{
                backgroundColor: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 12, padding: '20px 24px', marginBottom: 32,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                  {selectedRole && (
                    <div style={{
                      width: 36, height: 36, borderRadius: 8, backgroundColor: selectedRole.bg,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <selectedRole.icon size={18} color={selectedRole.color} />
                    </div>
                  )}
                  <div>
                    <p style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.08em' }}>You selected</p>
                    <p style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>{role}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {selectedRole?.perks.map(p => (
                    <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#94A3B8' }}>
                      <div style={{ width: 18, height: 18, borderRadius: '50%', backgroundColor: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <svg viewBox="0 0 12 12" fill="none" style={{ width: 10, height: 10 }}>
                          <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                      {p}
                    </div>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setStep(1)}
                style={{
                  fontSize: 13, color: '#64748B', background: 'none', border: 'none',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, padding: 0,
                }}
              >
                ← Change role
              </button>
            </div>
          )}
        </div>

        <p style={{ fontSize: 12, color: '#334155', marginTop: 'auto' }}>
          © 2026 QuillNest, Inc. All rights reserved.
        </p>
      </div>

      {/* ── RIGHT PANEL (FORM) ──────────────────────── */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#fff', padding: '40px 32px',
      }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          {/* Mobile logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 32 }}
            className="lg:hidden">
            <div style={{ width: 28, height: 28, borderRadius: 6, backgroundColor: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <PenLine size={14} color="#fff" />
            </div>
            <span style={{ fontSize: 16, fontWeight: 700, color: '#0F172A' }}>QuillNest</span>
          </div>

          {/* ── STEP 1: Role Picker ───────────────── */}
          {step === 1 && (
            <div>
              <h2 style={{ fontSize: 26, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.025em', marginBottom: 6 }}>
                Create your account
              </h2>
              <p style={{ fontSize: 15, color: '#64748B', marginBottom: 32 }}>
                Already have an account?{' '}
                <Link to="/login" style={{ color: '#2563EB', fontWeight: 500, textDecoration: 'none' }}>Sign in</Link>
              </p>

              <p style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 12 }}>
                Choose your role to get started
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
                {ROLES.map(r => (
                  <button
                    key={r.id}
                    onClick={() => setRole(r.id)}
                    style={{
                      display: 'flex', alignItems: 'flex-start', gap: 14, padding: '16px 18px',
                      borderRadius: 10, border: `2px solid ${role === r.id ? r.color : '#E2E8F0'}`,
                      backgroundColor: role === r.id ? r.bg : '#fff',
                      cursor: 'pointer', textAlign: 'left', width: '100%',
                      transition: 'all 0.15s ease',
                      outline: 'none',
                    }}
                  >
                    <div style={{
                      width: 36, height: 36, borderRadius: 8,
                      backgroundColor: role === r.id ? r.bg : '#F8FAFC',
                      border: `1px solid ${role === r.id ? r.border : '#E2E8F0'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                      <r.icon size={18} color={role === r.id ? r.color : '#94A3B8'} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                        <p style={{ fontSize: 15, fontWeight: 600, color: role === r.id ? r.color : '#0F172A' }}>
                          {r.label}
                        </p>
                        {role === r.id && (
                          <div style={{
                            width: 18, height: 18, borderRadius: '50%', backgroundColor: r.color,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>
                            <svg viewBox="0 0 12 12" fill="none" style={{ width: 10, height: 10 }}>
                              <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5 }}>{r.description}</p>
                    </div>
                  </button>
                ))}
              </div>

              <button
                disabled={!role}
                onClick={() => setStep(2)}
                style={{
                  width: '100%', height: 44, borderRadius: 8, border: 'none',
                  backgroundColor: role ? '#2563EB' : '#E2E8F0',
                  color: role ? '#fff' : '#94A3B8',
                  fontSize: 15, fontWeight: 600, cursor: role ? 'pointer' : 'not-allowed',
                  transition: 'background 0.15s',
                }}
              >
                Continue as {role || '…'}
              </button>
            </div>
          )}

          {/* ── STEP 2: Form ─────────────────────── */}
          {step === 2 && (
            <div>
              {/* Progress + back */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
                <button
                  onClick={() => setStep(1)}
                  style={{ fontSize: 13, color: '#94A3B8', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                >
                  ← Back
                </button>
                {selectedRole && (
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    backgroundColor: selectedRole.bg, border: `1px solid ${selectedRole.border}`,
                    borderRadius: 99, padding: '4px 12px',
                    fontSize: 12, fontWeight: 600, color: selectedRole.color,
                  }}>
                    <selectedRole.icon size={12} />
                    {role}
                  </div>
                )}
              </div>

              <h2 style={{ fontSize: 26, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.025em', marginBottom: 6 }}>
                Complete your profile
              </h2>
              <p style={{ fontSize: 15, color: '#64748B', marginBottom: 28 }}>
                Already have an account?{' '}
                <Link to="/login" style={{ color: '#2563EB', fontWeight: 500, textDecoration: 'none' }}>Sign in</Link>
              </p>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {/* Full name */}
                <div>
                  <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#0F172A', marginBottom: 6 }}>
                    Full name
                  </label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <User size={15} color="#94A3B8" style={{ position: 'absolute', left: 12, pointerEvents: 'none' }} />
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Jane Doe"
                      required
                      autoComplete="name"
                      style={{
                        width: '100%', height: 42, paddingLeft: 36, paddingRight: 12,
                        fontSize: 14, color: '#0F172A', borderRadius: 8,
                        border: '1px solid #CBD5E1', outline: 'none',
                        fontFamily: 'Inter, sans-serif',
                      }}
                      onFocus={e => e.target.style.borderColor = '#2563EB'}
                      onBlur={e => e.target.style.borderColor = '#CBD5E1'}
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#0F172A', marginBottom: 6 }}>
                    Email address
                  </label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <Mail size={15} color="#94A3B8" style={{ position: 'absolute', left: 12, pointerEvents: 'none' }} />
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      autoComplete="email"
                      style={{
                        width: '100%', height: 42, paddingLeft: 36, paddingRight: 12,
                        fontSize: 14, color: '#0F172A', borderRadius: 8,
                        border: '1px solid #CBD5E1', outline: 'none',
                        fontFamily: 'Inter, sans-serif',
                      }}
                      onFocus={e => e.target.style.borderColor = '#2563EB'}
                      onBlur={e => e.target.style.borderColor = '#CBD5E1'}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#0F172A', marginBottom: 6 }}>
                    Password
                  </label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <Lock size={15} color="#94A3B8" style={{ position: 'absolute', left: 12, pointerEvents: 'none' }} />
                    <input
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      style={{
                        width: '100%', height: 42, paddingLeft: 36, paddingRight: 42,
                        fontSize: 14, color: '#0F172A', borderRadius: 8,
                        border: '1px solid #CBD5E1', outline: 'none',
                        fontFamily: 'Inter, sans-serif',
                      }}
                      onFocus={e => e.target.style.borderColor = '#2563EB'}
                      onBlur={e => e.target.style.borderColor = '#CBD5E1'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(!showPw)}
                      style={{
                        position: 'absolute', right: 12, background: 'none',
                        border: 'none', cursor: 'pointer', color: '#94A3B8', padding: 0, display: 'flex',
                      }}
                    >
                      {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: '100%', height: 44, borderRadius: 8, border: 'none',
                    backgroundColor: '#2563EB', color: '#fff',
                    fontSize: 15, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    opacity: loading ? 0.7 : 1,
                  }}
                >
                  {loading
                    ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Creating account…</>
                    : `Create ${role} account`
                  }
                </button>
              </form>

              <p style={{ fontSize: 13, color: '#94A3B8', textAlign: 'center', marginTop: 24 }}>
                By creating an account, you agree to our{' '}
                <a href="#" style={{ color: '#64748B', textDecoration: 'underline' }}>Terms</a>
                {' '}and{' '}
                <a href="#" style={{ color: '#64748B', textDecoration: 'underline' }}>Privacy Policy</a>.
              </p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}
