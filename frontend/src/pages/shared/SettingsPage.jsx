import { useState } from 'react';
import { User, Lock, Bell, Shield, Check, Loader2, Eye, EyeOff } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useAuthStore from '../../store/authStore';
import api from '../../lib/axios';

const SECTIONS = [
  { id: 'general',       icon: User,   label: 'General' },
  { id: 'security',      icon: Lock,   label: 'Security' },
  { id: 'notifications', icon: Bell,   label: 'Notifications' },
];

export default function SettingsPage() {
  const [active, setActive] = useState('general');

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.025em' }}>Settings</h1>
        <p style={{ fontSize: 14, color: '#64748B', marginTop: 4 }}>Manage your account preferences and security.</p>
      </div>

      <div style={{ display: 'flex', gap: 24 }}>
        {/* Sidebar nav */}
        <nav style={{ width: 200, flexShrink: 0 }}>
          <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' }}>
            {SECTIONS.map(s => (
              <button
                key={s.id}
                onClick={() => setActive(s.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  width: '100%', padding: '12px 16px', border: 'none',
                  backgroundColor: active === s.id ? '#EFF6FF' : 'transparent',
                  color: active === s.id ? '#2563EB' : '#475569',
                  fontSize: 14, fontWeight: active === s.id ? 600 : 500,
                  cursor: 'pointer', textAlign: 'left',
                  borderRight: active === s.id ? '3px solid #2563EB' : '3px solid transparent',
                  transition: 'all 0.15s',
                }}
              >
                <s.icon size={15} /> {s.label}
              </button>
            ))}
          </div>
        </nav>

        {/* Content */}
        <div style={{ flex: 1 }}>
          {active === 'general'       && <GeneralSettings />}
          {active === 'security'      && <SecuritySettings />}
          {active === 'notifications' && <NotificationSettings />}
        </div>
      </div>
    </div>
  );
}

/* ── General ── */
function GeneralSettings() {
  const { user, updateUser } = useAuthStore();
  const [name, setName]      = useState(user?.name || '');
  const [bio, setBio]        = useState(user?.bio || '');
  const [saving, setSaving]  = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.patch('/auth/profile', { name, bio });
      updateUser({ name: data.user.name, bio: data.user.bio });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  return (
    <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: 28 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600, color: '#0F172A', marginBottom: 24 }}>General settings</h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <FormField label="Full name">
          <input value={name} onChange={e => setName(e.target.value)} style={inputStyle} />
        </FormField>
        <FormField label="Email address">
          <input value={user?.email || ''} disabled style={{ ...inputStyle, backgroundColor: '#F8FAFC', color: '#94A3B8' }} />
          <p style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>Email cannot be changed.</p>
        </FormField>
        <FormField label="Role">
          <div style={{ ...inputStyle, display: 'flex', alignItems: 'center', gap: 8, color: '#64748B' }}>
            <Shield size={14} /> {user?.role}
          </div>
        </FormField>
        <FormField label="Bio">
          <textarea value={bio} onChange={e => setBio(e.target.value)} rows={3}
            placeholder="Tell your team about yourself…"
            style={{ ...inputStyle, height: 'auto', resize: 'vertical', padding: '10px 12px' }}
          />
        </FormField>

        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 8, borderTop: '1px solid #F1F5F9' }}>
          <button onClick={handleSave} disabled={saving} style={primaryBtnStyle}>
            {saving ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Check size={14} />}
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Security ── */
function SecuritySettings() {
  const [current, setCurrent] = useState('');
  const [newPw, setNewPw]     = useState('');
  const [confirm, setConfirm] = useState('');
  const [showCurr, setShowCurr] = useState(false);
  const [showNew, setShowNew]   = useState(false);
  const [saving, setSaving]     = useState(false);

  const handleChange = async () => {
    if (newPw !== confirm) return toast.error('Passwords do not match');
    if (newPw.length < 8)  return toast.error('Password must be at least 8 characters');
    setSaving(true);
    try {
      await api.patch('/auth/profile', { password: newPw });
      toast.success('Password updated');
      setCurrent(''); setNewPw(''); setConfirm('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password update failed');
    } finally { setSaving(false); }
  };

  return (
    <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: 28 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600, color: '#0F172A', marginBottom: 24 }}>Security</h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <FormField label="Current password">
          <PasswordInput value={current} onChange={setCurrent} show={showCurr} setShow={setShowCurr} placeholder="••••••••" />
        </FormField>
        <FormField label="New password">
          <PasswordInput value={newPw} onChange={setNewPw} show={showNew} setShow={setShowNew} placeholder="Minimum 8 characters" />
        </FormField>
        <FormField label="Confirm new password">
          <PasswordInput value={confirm} onChange={setConfirm} show={false} setShow={() => {}} placeholder="Re-enter new password" />
        </FormField>

        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 8, borderTop: '1px solid #F1F5F9' }}>
          <button onClick={handleChange} disabled={saving || !current || !newPw || !confirm} style={primaryBtnStyle}>
            {saving ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Lock size={14} />}
            Update password
          </button>
        </div>
      </div>

      {/* Session section */}
      <div style={{ marginTop: 28, paddingTop: 24, borderTop: '1px solid #F1F5F9' }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 8 }}>Active sessions</h3>
        <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 8, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: 13, fontWeight: 500, color: '#334155' }}>Current session</p>
            <p style={{ fontSize: 12, color: '#94A3B8', marginTop: 2 }}>Active now · JWT token (7d)</p>
          </div>
          <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 4, backgroundColor: '#F0FDF4', color: '#16A34A', fontWeight: 600, border: '1px solid #BBF7D0' }}>Active</span>
        </div>
      </div>
    </div>
  );
}

/* ── Notifications ── */
function NotificationSettings() {
  const [prefs, setPrefs] = useState({
    invitations: true, approvals: true, rejections: true,
    comments: true, deadlines: true, mentions: false,
  });

  const toggle = key => setPrefs(p => ({ ...p, [key]: !p[key] }));

  const ITEMS = [
    { key: 'invitations', label: 'Project invitations', desc: 'Get notified when an admin invites you to a project' },
    { key: 'approvals',   label: 'Manuscript approvals', desc: 'Get notified when your chapter is approved' },
    { key: 'rejections',  label: 'Change requests', desc: 'Get notified when your chapter needs revisions' },
    { key: 'comments',    label: 'Inline comments', desc: 'Get notified when someone comments on your work' },
    { key: 'deadlines',   label: 'Deadline reminders', desc: 'Receive alerts when a deadline is approaching' },
    { key: 'mentions',    label: 'Mentions', desc: 'Get notified when someone @mentions you in chat' },
  ];

  return (
    <div style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: 28 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600, color: '#0F172A', marginBottom: 8 }}>Notification preferences</h2>
      <p style={{ fontSize: 14, color: '#64748B', marginBottom: 24 }}>Choose what you want to be notified about.</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {ITEMS.map((item, i) => (
          <div key={item.key} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '16px 0',
            borderBottom: i < ITEMS.length - 1 ? '1px solid #F1F5F9' : 'none',
          }}>
            <div>
              <p style={{ fontSize: 14, fontWeight: 500, color: '#0F172A' }}>{item.label}</p>
              <p style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>{item.desc}</p>
            </div>
            {/* Toggle */}
            <button
              onClick={() => toggle(item.key)}
              style={{
                width: 44, height: 24, borderRadius: 99, border: 'none',
                backgroundColor: prefs[item.key] ? '#2563EB' : '#E2E8F0',
                cursor: 'pointer', position: 'relative', transition: 'background 0.2s',
                flexShrink: 0,
              }}
            >
              <div style={{
                width: 18, height: 18, borderRadius: '50%', backgroundColor: '#fff',
                position: 'absolute', top: 3, transition: 'left 0.2s',
                left: prefs[item.key] ? 23 : 3,
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
              }} />
            </button>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24, paddingTop: 16, borderTop: '1px solid #F1F5F9' }}>
        <button onClick={() => toast.success('Notification preferences saved')} style={primaryBtnStyle}>
          <Check size={14} /> Save preferences
        </button>
      </div>
    </div>
  );
}

/* ── Helpers ── */
const inputStyle = {
  width: '100%', height: 40, padding: '0 12px', borderRadius: 8,
  border: '1px solid #CBD5E1', fontSize: 14, color: '#0F172A',
  fontFamily: 'Inter, sans-serif', outline: 'none', boxSizing: 'border-box',
  backgroundColor: '#fff',
};

const primaryBtnStyle = {
  display: 'inline-flex', alignItems: 'center', gap: 6,
  height: 38, padding: '0 20px', borderRadius: 8, border: 'none',
  backgroundColor: '#2563EB', color: '#fff',
  fontSize: 14, fontWeight: 600, cursor: 'pointer',
};

function FormField({ label, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#334155', marginBottom: 6 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function PasswordInput({ value, onChange, show, setShow, placeholder }) {
  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ ...inputStyle, paddingRight: 40 }}
      />
      <button type="button" onClick={() => setShow(!show)} style={{ position: 'absolute', right: 10, background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex' }}>
        {show ? <EyeOff size={15} /> : <Eye size={15} />}
      </button>
    </div>
  );
}
