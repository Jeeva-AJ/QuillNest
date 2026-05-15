import { useState, useEffect } from 'react';
import { User, Mail, Shield, Calendar, BookOpen, Users, FileText, Edit2, Check, X, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useAuthStore from '../../store/authStore';
import api from '../../lib/axios';

const ROLE_COLORS = {
  Admin:  { color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE' },
  Author: { color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE' },
  Editor: { color: '#16A34A', bg: '#F0FDF4', border: '#BBF7D0' },
};

export default function ProfilePage() {
  const { user, updateUser }    = useAuthStore();
  const [editing, setEditing]   = useState(false);
  const [name, setName]         = useState(user?.name || '');
  const [bio, setBio]           = useState(user?.bio || '');
  const [saving, setSaving]     = useState(false);
  const [stats, setStats]       = useState({ projects: 0, manuscripts: 0, members: 0 });

  const roleStyle = ROLE_COLORS[user?.role] || ROLE_COLORS.Author;

  useEffect(() => {
    // Fetch user-specific stats
    const fetchStats = async () => {
      try {
        if (user?.role === 'Admin') {
          const { data } = await api.get('/projects');
          const totalMembers = data.reduce((s, p) => s + (p.members?.length || 0), 0);
          setStats({ projects: data.length, manuscripts: 0, members: totalMembers });
        } else {
          const { data } = await api.get('/manuscripts');
          setStats({ projects: 0, manuscripts: data.length, members: 0 });
        }
      } catch { /* non-critical */ }
    };
    fetchStats();
  }, [user?.role]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.patch('/auth/profile', { name, bio });
      updateUser({ name: data.user.name, bio: data.user.bio });
      toast.success('Profile updated');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>

      {/* ── PAGE HEADER ── */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.025em' }}>Profile</h1>
        <p style={{ fontSize: 14, color: '#64748B', marginTop: 4 }}>Your personal information and workspace activity.</p>
      </div>

      {/* ── PROFILE CARD ── */}
      <div style={{
        backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: 12,
        overflow: 'hidden', marginBottom: 20,
      }}>
        {/* Cover strip */}
        <div style={{
          height: 80, background: `linear-gradient(135deg, ${roleStyle.color}22, ${roleStyle.color}08)`,
          borderBottom: `1px solid ${roleStyle.border}`,
        }} />

        <div style={{ padding: '0 28px 28px' }}>
          {/* Avatar + name */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: -28, marginBottom: 20 }}>
            <div style={{
              width: 72, height: 72, borderRadius: 16,
              backgroundColor: roleStyle.color, border: '4px solid #fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 28, fontWeight: 700, color: '#fff',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>

            {!editing ? (
              <button
                onClick={() => setEditing(true)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '8px 16px', borderRadius: 8,
                  border: '1px solid #E2E8F0', backgroundColor: '#fff',
                  fontSize: 13, fontWeight: 500, color: '#475569', cursor: 'pointer',
                }}
              >
                <Edit2 size={13} /> Edit profile
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => setEditing(false)} style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #E2E8F0', background: '#fff', fontSize: 13, cursor: 'pointer', color: '#475569' }}>
                  <X size={13} />
                </button>
                <button onClick={handleSave} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, border: 'none', backgroundColor: '#2563EB', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                  {saving ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <Check size={13} />}
                  Save
                </button>
              </div>
            )}
          </div>

          {/* Name + role */}
          {editing ? (
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              style={{ fontSize: 20, fontWeight: 700, color: '#0F172A', border: '1px solid #E2E8F0', borderRadius: 8, padding: '6px 12px', width: '100%', marginBottom: 12, fontFamily: 'Inter, sans-serif', outline: 'none' }}
            />
          ) : (
            <h2 style={{ fontSize: 22, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em', marginBottom: 8 }}>
              {user?.name}
            </h2>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '4px 10px', borderRadius: 6,
              backgroundColor: roleStyle.bg, border: `1px solid ${roleStyle.border}`,
              fontSize: 12, fontWeight: 600, color: roleStyle.color,
            }}>
              <Shield size={11} /> {user?.role}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#94A3B8' }}>
              <Calendar size={13} />
              Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'recently'}
            </span>
          </div>

          {/* Fields */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Email</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#334155' }}>
                <Mail size={14} color="#94A3B8" /> {user?.email}
              </div>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Role</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#334155' }}>
                <User size={14} color="#94A3B8" /> {user?.role}
              </div>
            </div>
          </div>

          {/* Bio */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Bio</label>
            {editing ? (
              <textarea
                value={bio}
                onChange={e => setBio(e.target.value)}
                rows={3}
                placeholder="Tell us a little about yourself…"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 14, color: '#0F172A', fontFamily: 'Inter, sans-serif', resize: 'vertical', outline: 'none' }}
              />
            ) : (
              <p style={{ fontSize: 14, color: user?.bio ? '#334155' : '#94A3B8', lineHeight: 1.6 }}>
                {user?.bio || 'No bio yet. Click "Edit profile" to add one.'}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ── STATS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {user?.role === 'Admin' ? (
          <>
            <StatCard icon={BookOpen} label="Projects" value={stats.projects} color="#2563EB" />
            <StatCard icon={Users} label="Team members" value={stats.members} color="#7C3AED" />
            <StatCard icon={FileText} label="Manuscripts managed" value={stats.manuscripts} color="#16A34A" />
          </>
        ) : (
          <>
            <StatCard icon={FileText} label="My manuscripts" value={stats.manuscripts} color="#2563EB" />
            <StatCard icon={BookOpen} label="Published works" value={0} color="#16A34A" />
            <StatCard icon={Users} label="Collaborations" value={0} color="#7C3AED" />
          </>
        )}
      </div>

      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '20px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: '#64748B' }}>{label}</span>
        <div style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: `${color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={15} color={color} />
        </div>
      </div>
      <p style={{ fontSize: 32, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.03em', lineHeight: 1 }}>{value}</p>
    </div>
  );
}
