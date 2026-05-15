import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import GlobalChatbot from './GlobalChatbot';

// Pages that need full-height, unconstrained layout (no max-width wrapper)
const FULL_HEIGHT_ROUTES = [
  '/workspace',
  '/review',
  '/discussion',
];

function isFullHeight(pathname) {
  return FULL_HEIGHT_ROUTES.some(r => pathname.includes(r));
}

export default function AppLayout() {
  const { pathname } = useLocation();
  const fullHeight = isFullHeight(pathname);

  return (
    <div className="app-shell">
      {/* Fixed-width sidebar */}
      <Sidebar />

      {/* Main column */}
      <div className="app-main">
        <Topbar />
        <div className="app-content" style={fullHeight ? { padding: 0, overflow: 'hidden' } : {}}>
          {fullHeight ? (
            // Full-height workspaces fill the content area completely
            <div style={{ height: '100%', padding: '32px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
              <Outlet />
            </div>
          ) : (
            <div className="max-w-[1200px] w-full mx-auto">
              <Outlet />
            </div>
          )}
        </div>
      </div>

      {/* Global AI Chatbot */}
      <GlobalChatbot />
    </div>
  );
}