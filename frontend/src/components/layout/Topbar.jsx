import { useLocation } from 'react-router-dom';
import { Bell, Search } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useNotificationStore from '../../store/notificationStore';
import { Link } from 'react-router-dom';

const BREADCRUMBS = {
  '/author/dashboard':    ['Workspace', 'My Projects'],
  '/admin/dashboard':     ['Management', 'Dashboard'],
  '/admin/projects/new':  ['Management', 'New Anthology'],
  '/editor/dashboard':    ['Editorial', 'Review Queue'],
  '/notifications':       ['Account', 'Notifications'],
  '/profile':             ['Account', 'Profile'],
};

export default function Topbar() {
  const { user }          = useAuthStore();
  const { notifications } = useNotificationStore();
  const location          = useLocation();

  const crumbs = BREADCRUMBS[location.pathname] ||
    Object.entries(BREADCRUMBS).find(([k]) => location.pathname.startsWith(k))?.[1] ||
    ['Workspace'];

  const unread = notifications?.filter(n => !n.read).length ?? 0;

  return (
    <div className="app-topbar justify-between">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-[14px]">
        <span className="text-slate-400 font-[500]">{crumbs[0]}</span>
        {crumbs[1] && (
          <>
            <span className="text-slate-300">/</span>
            <span className="text-slate-700 font-[600]">{crumbs[1]}</span>
          </>
        )}
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <button className="btn btn-ghost btn-sm gap-2 text-slate-400">
          <Search size={15} />
          <span className="hidden sm:inline text-[13px]">Search…</span>
        </button>

        {/* Notifications */}
        <Link to="/notifications" className="btn btn-ghost btn-sm relative">
          <Bell size={16} className="text-slate-500" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-blue-600 text-white text-[10px] font-[600] rounded-full flex items-center justify-center">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Link>

        {/* User chip */}
        {user && (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200 ml-1">
            <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center text-white text-[12px] font-[600]">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="hidden sm:block">
              <p className="text-[13px] font-[600] text-slate-800 leading-none">{user.name}</p>
              <p className="text-[11px] text-slate-400 leading-none mt-0.5">{user.role}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
