import { Link } from 'react-router-dom';
import {
  PenLine, ArrowRight, CheckCircle2,
  Zap, Users, MessageSquare, BookOpen,
} from 'lucide-react';

/* ─── DATA ───────────────────────────────────────────────── */

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Process',  href: '#process'  },
  { label: 'Showcase', href: '#showcase' },
  { label: 'Pricing',  href: '#pricing'  },
];

const STATS = [
  { value: '2,500+', label: 'Authors worldwide' },
  { value: '800+',   label: 'Anthologies published' },
  { value: '12M+',   label: 'Words written' },
  { value: '99.9%',  label: 'Uptime reliability' },
];

const FEATURES = [
  {
    icon: Zap,
    title: 'Real-time collaboration',
    desc: 'Multiple authors edit simultaneously with conflict-free merging and live cursor presence across every chapter.',
  },
  {
    icon: Users,
    title: 'Role-based access',
    desc: 'Structured permissions for Admins, Authors, and Editors — everyone sees exactly what they need, nothing more.',
  },
  {
    icon: MessageSquare,
    title: 'Editorial feedback',
    desc: 'Threaded chapter comments, inline annotations, and decision tracking built directly into the writing workflow.',
  },
];

const TRUST = [
  'No credit card required',
  'Free for small teams',
  'SOC 2 compliant',
];

/* ─── COMPONENT ──────────────────────────────────────────── */

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#ffffff', fontFamily: 'Inter, sans-serif' }}>

      {/* ══════════════════════════════════════════════════
          NAVBAR  —  fixed, 72 px tall
      ══════════════════════════════════════════════════ */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        height: 72,
        backgroundColor: 'rgba(255,255,255,0.95)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid #E2E8F0',
        display: 'flex', alignItems: 'center',
      }}>
        <div style={{
          maxWidth: 1280, margin: '0 auto', padding: '0 32px',
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8, backgroundColor: '#2563EB',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <PenLine size={16} color="#fff" />
            </div>
            <span style={{ fontSize: 17, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.03em' }}>
              Quill<span style={{ color: '#2563EB' }}>Nest</span>
            </span>
          </Link>

          {/* Center nav */}
          <nav style={{ display: 'flex', gap: 32, listStyle: 'none' }}>
            {NAV_LINKS.map(l => (
              <a key={l.label} href={l.href} style={{
                fontSize: 14, fontWeight: 500, color: '#64748B', textDecoration: 'none',
                transition: 'color 0.15s',
              }}
                onMouseEnter={e => e.target.style.color = '#0F172A'}
                onMouseLeave={e => e.target.style.color = '#64748B'}
              >{l.label}</a>
            ))}
          </nav>

          {/* CTA */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link to="/login" style={{
              fontSize: 14, fontWeight: 500, color: '#475569', textDecoration: 'none',
              padding: '8px 16px', borderRadius: 8, border: '1px solid #E2E8F0',
              transition: 'background 0.15s',
            }}>Sign in</Link>
            <Link to="/register" style={{
              fontSize: 14, fontWeight: 600, color: '#fff', textDecoration: 'none',
              padding: '8px 20px', borderRadius: 8, backgroundColor: '#2563EB',
              transition: 'background 0.15s',
            }}>Get started</Link>
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════════════
          HERO  —  72 px top-offset + 96 px internal padding
      ══════════════════════════════════════════════════ */}
      <section style={{
        paddingTop: 72 + 96,   /* navbar height + desired gap */
        paddingBottom: 96,
        backgroundColor: '#ffffff',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px' }}>
          {/* Eyebrow */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE',
            borderRadius: 99, padding: '6px 14px',
            fontSize: 13, fontWeight: 500, color: '#2563EB',
            marginBottom: 28,
          }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: '#2563EB' }} />
            Now in public beta — join 2,500+ authors
          </div>

          {/* Headline */}
          <h1 style={{
            fontSize: 'clamp(40px, 5vw, 62px)',
            fontWeight: 700,
            color: '#0F172A',
            lineHeight: 1.08,
            letterSpacing: '-0.035em',
            maxWidth: 760,
            marginBottom: 24,
          }}>
            Collaborative publishing<br />
            for modern{' '}
            <span style={{ color: '#2563EB' }}>editorial teams.</span>
          </h1>

          {/* Sub-headline */}
          <p style={{
            fontSize: 18, fontWeight: 400, color: '#64748B',
            lineHeight: 1.65, maxWidth: 560, marginBottom: 40,
          }}>
            QuillNest brings your authors, editors, and admins into one
            structured workspace. Coordinate chapters, review drafts, and
            publish anthology collections — faster.
          </p>

          {/* CTA buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 40 }}>
            <Link to="/register" style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              height: 48, padding: '0 24px', borderRadius: 10,
              backgroundColor: '#2563EB', color: '#fff',
              fontSize: 15, fontWeight: 600, textDecoration: 'none',
              transition: 'background 0.15s',
            }}>
              Start for free <ArrowRight size={16} />
            </Link>
            <Link to="/login" style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              height: 48, padding: '0 24px', borderRadius: 10,
              backgroundColor: '#fff', color: '#334155',
              fontSize: 15, fontWeight: 500, textDecoration: 'none',
              border: '1px solid #E2E8F0',
              transition: 'background 0.15s',
            }}>
              Sign in to workspace
            </Link>
          </div>

          {/* Trust indicators */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 24px' }}>
            {TRUST.map(t => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#94A3B8' }}>
                <CheckCircle2 size={14} color="#16A34A" />
                {t}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          STATS BAND
      ══════════════════════════════════════════════════ */}
      <section style={{
        borderTop: '1px solid #E2E8F0',
        borderBottom: '1px solid #E2E8F0',
        backgroundColor: '#F8FAFC',
      }}>
        <div style={{
          maxWidth: 1280, margin: '0 auto', padding: '0 32px',
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
        }}>
          {STATS.map((s, i) => (
            <div key={i} style={{
              padding: '48px 24px', textAlign: 'center',
              borderRight: i < STATS.length - 1 ? '1px solid #E2E8F0' : 'none',
            }}>
              <div style={{ fontSize: 36, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.03em', lineHeight: 1, marginBottom: 8 }}>
                {s.value}
              </div>
              <div style={{ fontSize: 14, fontWeight: 500, color: '#64748B' }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          FEATURES SECTION
      ══════════════════════════════════════════════════ */}
      <section style={{ padding: '96px 0', backgroundColor: '#ffffff' }} id="features">
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px' }}>
          {/* Section header */}
          <div style={{ marginBottom: 56 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
              Platform features
            </p>
            <h2 style={{ fontSize: 'clamp(28px, 3vw, 38px)', fontWeight: 700, color: '#0F172A', letterSpacing: '-0.025em', lineHeight: 1.15, marginBottom: 16 }}>
              Built for the craft of publishing.
            </h2>
            <p style={{ fontSize: 17, color: '#64748B', maxWidth: 480 }}>
              Every tool in QuillNest is purpose-built for anthology production — not adapted from generic project management.
            </p>
          </div>

          {/* Feature grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            {FEATURES.map((f, i) => (
              <div key={i} style={{
                backgroundColor: '#fff', border: '1px solid #E2E8F0',
                borderRadius: 16, padding: 32,
                transition: 'box-shadow 0.2s, border-color 0.2s',
              }}
                onMouseEnter={e => {
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(15,23,42,0.08)';
                  e.currentTarget.style.borderColor = '#CBD5E1';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.borderColor = '#E2E8F0';
                }}
              >
                <div style={{
                  width: 40, height: 40, borderRadius: 10, backgroundColor: '#EFF6FF',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 20,
                }}>
                  <f.icon size={20} color="#2563EB" />
                </div>
                <h4 style={{ fontSize: 16, fontWeight: 600, color: '#0F172A', marginBottom: 10, letterSpacing: '-0.01em' }}>
                  {f.title}
                </h4>
                <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.65 }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS SECTION */}
      <section style={{ padding: '96px 0', backgroundColor: '#F8FAFC' }} id="process">
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px', textAlign: 'center' }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>How it works</p>
          <h2 style={{ fontSize: 'clamp(28px,3vw,38px)', fontWeight: 700, color: '#0F172A', letterSpacing: '-0.025em', marginBottom: 16 }}>From invitation to publication in 4 steps</h2>
          <p style={{ fontSize: 16, color: '#64748B', maxWidth: 520, margin: '0 auto 56px' }}>A structured editorial pipeline that keeps every contributor on the same page.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
            {[{ step:'01', title:'Create project', desc:'Admin creates an anthology, sets deadline, genre and page target.' },
              { step:'02', title:'Invite authors', desc:'Search and invite Authors and Editors with role-based permissions.' },
              { step:'03', title:'Write & review', desc:'Authors draft chapters; editors leave inline comments and request changes.' },
              { step:'04', title:'Publish', desc:'Admin exports the approved anthology as a polished PDF with one click.' },
            ].map(s => (
              <div key={s.step} style={{ textAlign: 'left', padding: 28, backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: 16 }}>
                <div style={{ fontSize: 32, fontWeight: 800, color: '#E2E8F0', letterSpacing: '-0.04em', marginBottom: 12 }}>{s.step}</div>
                <h4 style={{ fontSize: 15, fontWeight: 600, color: '#0F172A', marginBottom: 8 }}>{s.title}</h4>
                <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.6 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SHOWCASE SECTION */}
      <section style={{ padding: '96px 0', backgroundColor: '#fff' }} id="showcase">
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px', textAlign: 'center' }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>Showcase</p>
          <h2 style={{ fontSize: 'clamp(28px,3vw,38px)', fontWeight: 700, color: '#0F172A', letterSpacing: '-0.025em', marginBottom: 16 }}>Built for real publishing teams</h2>
          <p style={{ fontSize: 16, color: '#64748B', marginBottom: 48, maxWidth: 480, margin: '0 auto 48px' }}>Join thousands of creative teams producing anthology collections.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, textAlign: 'left' }}>
            {[{ title:'Echoes of the Forgotten', genre:'Fiction', chapters:12, authors:5 },
              { title:'The Midnight Anthology', genre:'Mystery', chapters:8,  authors:4 },
              { title:'Voices of Tomorrow',    genre:'Sci-Fi',  chapters:15, authors:7 },
            ].map((p, i) => (
              <div key={i} style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 16, padding: 24 }}>
                <div style={{ width: 48, height: 48, borderRadius: 10, backgroundColor: ['#2563EB','#7C3AED','#16A34A'][i], display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                  <BookOpen size={22} color="#fff" />
                </div>
                <h4 style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', marginBottom: 6 }}>{p.title}</h4>
                <p style={{ fontSize: 13, color: '#64748B', marginBottom: 12 }}>{p.genre} · {p.chapters} chapters · {p.authors} authors</p>
                <div style={{ height: 4, backgroundColor: '#E2E8F0', borderRadius: 99 }}>
                  <div style={{ width: `${60 + i*12}%`, height: '100%', borderRadius: 99, backgroundColor: ['#2563EB','#7C3AED','#16A34A'][i] }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section style={{ padding: '96px 0', backgroundColor: '#F8FAFC' }} id="pricing">
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>Pricing</p>
            <h2 style={{ fontSize: 'clamp(28px,3vw,42px)', fontWeight: 700, color: '#0F172A', letterSpacing: '-0.03em', marginBottom: 12 }}>Zero Cost. Infinite Creativity.</h2>
            <p style={{ fontSize: 17, color: '#64748B', maxWidth: 440, margin: '0 auto' }}>QuillNest is completely free for creative teams. No credit card. No hidden fees. Ever.</p>
          </div>

          <div style={{ maxWidth: 520, margin: '0 auto 64px' }}>
            <div style={{
              backgroundColor: '#fff', border: '2px solid #2563EB', borderRadius: 20, padding: 40,
              boxShadow: '0 8px 32px rgba(37,99,235,0.12)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                  <h3 style={{ fontSize: 22, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>Free Forever</h3>
                  <p style={{ fontSize: 14, color: '#64748B' }}>For teams of all sizes</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 40, fontWeight: 800, color: '#2563EB', letterSpacing: '-0.04em' }}>$0</div>
                  <div style={{ fontSize: 12, color: '#94A3B8' }}>/ month</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
                {[
                  'Unlimited anthology projects',
                  'Unlimited authors & editors',
                  'Real-time collaboration',
                  'AI writing assistant (Groq Llama3)',
                  'Version history & autosave',
                  'Inline editorial comments',
                  'PDF anthology export',
                  'Live team chat & presence',
                  'Role-based access control',
                ].map(f => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <CheckCircle2 size={16} color="#16A34A" style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: 14, color: '#334155' }}>{f}</span>
                  </div>
                ))}
              </div>
              <Link to="/register" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                height: 52, borderRadius: 12, border: 'none',
                backgroundColor: '#2563EB', color: '#fff',
                fontSize: 15, fontWeight: 700, textDecoration: 'none',
              }}>
                Get started free <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          {/* FAQ */}
          <div style={{ maxWidth: 680, margin: '0 auto' }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: '#0F172A', marginBottom: 24, textAlign: 'center' }}>Frequently asked questions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { q: 'Is it really free?', a: 'Yes. QuillNest is 100% free with no usage limits. We believe creative collaboration should be accessible to everyone.' },
                { q: 'How many team members can I invite?', a: 'Unlimited. Invite as many authors and editors as your project requires.' },
                { q: 'Is my data safe?', a: 'All data is stored securely in MongoDB with JWT-authenticated access. We never sell your data.' },
                { q: 'Can I export my anthology?', a: 'Yes — admins can export the full anthology as a formatted PDF once all chapters are approved.' },
              ].map((item, i) => (
                <div key={i} style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '20px 24px' }}>
                  <p style={{ fontSize: 15, fontWeight: 600, color: '#0F172A', marginBottom: 8 }}>{item.q}</p>
                  <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6 }}>{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA BAND */}
      <section style={{ backgroundColor: '#0F172A', padding: '96px 0' }}>
        <div style={{
          maxWidth: 1280, margin: '0 auto', padding: '0 32px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
        }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12, backgroundColor: '#1E3A8A',
            display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24,
          }}>
            <BookOpen size={24} color="#93C5FD" />
          </div>
          <h2 style={{
            fontSize: 'clamp(26px, 3vw, 38px)', fontWeight: 700, color: '#ffffff',
            letterSpacing: '-0.025em', lineHeight: 1.2, marginBottom: 16, maxWidth: 560,
          }}>
            Ready to orchestrate your next anthology?
          </h2>
          <p style={{ fontSize: 16, color: '#94A3B8', marginBottom: 40, maxWidth: 420 }}>
            Invite your team, create your first project, and start writing — in minutes.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            <Link to="/register" style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              height: 48, padding: '0 28px', borderRadius: 10,
              backgroundColor: '#2563EB', color: '#fff',
              fontSize: 15, fontWeight: 600, textDecoration: 'none',
            }}>
              Create free account
            </Link>
            <Link to="/login" style={{
              display: 'inline-flex', alignItems: 'center',
              height: 48, padding: '0 28px', borderRadius: 10,
              backgroundColor: 'rgba(255,255,255,0.08)', color: '#cbd5e1',
              fontSize: 15, fontWeight: 500, textDecoration: 'none',
              border: '1px solid rgba(255,255,255,0.12)',
            }}>
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════════════ */}
      <footer style={{ backgroundColor: '#ffffff', borderTop: '1px solid #E2E8F0', padding: '40px 0' }}>
        <div style={{
          maxWidth: 1280, margin: '0 auto', padding: '0 32px',
          display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16,
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 24, height: 24, borderRadius: 6, backgroundColor: '#2563EB',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <PenLine size={12} color="#fff" />
            </div>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em' }}>QuillNest</span>
          </div>

          {/* Links */}
          <div style={{ display: 'flex', gap: 24 }}>
            {['Privacy', 'Terms', 'Documentation', 'Status'].map(l => (
              <a key={l} href="#" style={{ fontSize: 13, color: '#94A3B8', textDecoration: 'none' }}
                onMouseEnter={e => e.target.style.color = '#475569'}
                onMouseLeave={e => e.target.style.color = '#94A3B8'}
              >{l}</a>
            ))}
          </div>

          {/* Copyright */}
          <p style={{ fontSize: 13, color: '#94A3B8' }}>
            © 2026 QuillNest, Inc.
          </p>
        </div>
      </footer>

    </div>
  );
}
