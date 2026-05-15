import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Bell, User, LogOut, BookOpen, Settings,
  PenLine, Shield, MessageSquare
} from 'lucide-react';
import useAuthStore from '../../store/authStore';

const AUTHOR_NAV = [
  {
    section: 'Workspace',
    links: [
      { to: '/author/dashboard',     icon: LayoutDashboard, label: 'My Projects' },
      { to: '/author/notifications', icon: Bell,            label: 'Notifications' },
    ],
  },
  {
    section: 'Account',
    links: [
      { to: '/author/profile',  icon: User,     label: 'Profile' },
      { to: '/author/settings', icon: Settings, label: 'Settings' },
    ],
  },
];

const ADMIN_NAV = [
  {
    section: 'Management',
    links: [
      { to: '/admin/dashboard',      icon: Shield,          label: 'Dashboard' },
      { to: '/admin/projects/new',   icon: BookOpen,        label: 'New Anthology' },
      { to: '/admin/notifications',  icon: Bell,            label: 'Notifications' },
    ],
  },
  {
    section: 'Account',
    links: [
      { to: '/admin/profile',  icon: User,     label: 'Profile' },
      { to: '/admin/settings', icon: Settings, label: 'Settings' },
    ],
  },
];

const EDITOR_NAV = [
  {
    section: 'Editorial',
    links: [
      { to: '/editor/dashboard',     icon: LayoutDashboard, label: 'Review Queue' },
      { to: '/editor/notifications', icon: Bell,            label: 'Notifications' },
    ],
  },
  {
    section: 'Account',
    links: [
      { to: '/editor/profile',  icon: User,     label: 'Profile' },
      { to: '/editor/settings', icon: Settings, label: 'Settings' },
    ],
  },
];

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const navGroups =
    user?.role === 'Admin'  ? ADMIN_NAV  :
    user?.role === 'Editor' ? EDITOR_NAV : AUTHOR_NAV;

  const handleLogout = () => { logout(); navigate('/'); };

  // Check if current path is a discussion route
  const isDiscussion = location.pathname.includes('/discussion/');
  const discussionPrefix =
    user?.role === 'Admin' ? '/admin/discussion/' :
    user?.role === 'Editor' ? '/editor/discussion/' : '/author/discussion/';

  return (
    <aside className="app-sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-600 rounded-md flex items-center justify-center flex-shrink-0">
            <PenLine size={14} className="text-white" />
          </div>
          <span className="text-[15px] font-[700] text-slate-900 tracking-tight">
            QuillNest
          </span>
        </div>
      </div>

      {/* Nav groups */}
      <nav className="flex-1 px-2 py-4 space-y-6">
        {navGroups.map((group) => (
          <div key={group.section} className="sidebar-section" style={{ padding: 0 }}>
            <p className="sidebar-section-label">{group.section}</p>
            <div className="space-y-0.5 mt-1">
              {group.links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
                >
                  <link.icon size={16} className="sidebar-icon" />
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}

        {/* Discussion (context-aware — shown when in a project discussion) */}
        {isDiscussion && (
          <div className="sidebar-section" style={{ padding: 0 }}>
            <p className="sidebar-section-label">Discussion</p>
            <div className="space-y-0.5 mt-1">
              <div className={`sidebar-item active`}>
                <MessageSquare size={16} className="sidebar-icon" />
                <span>Team Chat</span>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Bottom: user + logout */}
      <div className="sidebar-bottom">
        {user && (
          <div className="px-3 py-3 mb-2 rounded-lg bg-slate-50 border border-slate-100">
            <p className="text-[13px] font-[600] text-slate-800 truncate">{user.name}</p>
            <p className="text-[12px] text-slate-400 truncate">{user.email}</p>
            <span className="mt-1.5 inline-block badge badge-blue text-[11px]">
              {user.role}
            </span>
          </div>
        )}
        <button onClick={handleLogout} className="sidebar-item btn-danger w-full">
          <LogOut size={16} className="sidebar-icon text-red-500" />
          <span className="text-red-600 font-[500]">Sign out</span>
        </button>
      </div>
    </aside>
  );
}