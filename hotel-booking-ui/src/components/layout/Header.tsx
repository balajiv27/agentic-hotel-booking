import { Link, useLocation } from 'react-router-dom';

export default function Header() {
  const loc = useLocation();
  const isChat = loc.pathname === '/chat';

  return (
    <header className="bg-blue-700 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-white no-underline">
          <span className="text-2xl">🏨</span>
          <span className="text-xl font-bold tracking-tight">Agentara</span>
        </Link>
        <nav className="flex items-center gap-4">
          <Link
            to="/"
            className={`text-sm font-medium px-3 py-1.5 rounded transition-colors ${
              !isChat ? 'bg-white/20' : 'hover:bg-white/10'
            }`}
          >
            Search Hotels
          </Link>
          <Link
            to="/chat"
            className={`text-sm font-medium px-3 py-1.5 rounded transition-colors flex items-center gap-1.5 ${
              isChat ? 'bg-white/20' : 'hover:bg-white/10'
            }`}
          >
            <span>✨</span> AI Agent
          </Link>
        </nav>
      </div>
    </header>
  );
}
