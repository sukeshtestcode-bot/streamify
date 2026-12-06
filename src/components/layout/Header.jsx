import SvgIcon from '../common/SvgIcon.jsx';
import StreamlifyLogo from '../common/StreamlifyLogo.jsx';

const Header = ({
  profileInfo,
  currentUser,
  subscribedProviders = [],
  onGoSearch,
  onGoProfile,
  onGoAdmin,
  onLogout,
}) => (
  <header className="sticky top-0 z-20 bg-[#09090b]/80 backdrop-blur-xl border-b border-white/[0.06] px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
    <div className="flex items-center gap-4 flex-1 min-w-0">
      <div className="lg:hidden flex-shrink-0">
        <StreamlifyLogo size="sm" />
      </div>

      <button
        type="button"
        onClick={onGoSearch}
        className="hidden sm:flex items-center justify-between gap-3 w-full max-w-md min-h-[40px] px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.08] border border-white/[0.07] text-xs text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2.5 truncate">
          <SvgIcon name="search" className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
          <span className="truncate">Search movies, TV shows, genres...</span>
        </span>
        <kbd className="px-1.5 py-0.5 rounded bg-black/40 border border-white/10 text-[10px] font-mono text-zinc-500">
          ⌘K
        </kbd>
      </button>
    </div>

    <div className="flex items-center gap-2 flex-shrink-0">
      <button
        type="button"
        onClick={onGoSearch}
        aria-label="Search"
        className="sm:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
      >
        <SvgIcon name="search" className="w-4 h-4" />
      </button>

      {currentUser?.role === 'admin' && (
        <button
          type="button"
          onClick={onGoAdmin}
          className="hidden sm:inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#e50914]/15 hover:bg-[#e50914]/25 border border-[#e50914]/35 text-[11px] font-bold text-red-200 transition-colors cursor-pointer"
        >
          <SvgIcon name="shield" className="w-3.5 h-3.5 text-[#e50914]" />
          <span>Admin</span>
        </button>
      )}

      <button
        type="button"
        onClick={onGoProfile}
        className="hidden md:inline-flex items-center gap-2 min-h-[38px] px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.07] text-xs font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-400" />
        <span>{subscribedProviders.length} Active Services</span>
      </button>

      <button
        type="button"
        onClick={onGoProfile}
        aria-label="Profile"
        title={`${profileInfo.displayName} (${currentUser?.role || 'member'})`}
        className="w-9 h-9 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-800 hover:from-zinc-600 hover:to-zinc-700 ring-1 ring-white/15 flex items-center justify-center text-xs font-bold text-white cursor-pointer transition-all"
      >
        {profileInfo.displayName.slice(0, 2).toUpperCase()}
      </button>

      {onLogout && (
        <button
          type="button"
          onClick={onLogout}
          className="lg:hidden min-h-[36px] px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/[0.08] text-[11px] font-semibold text-zinc-300 cursor-pointer"
        >
          Sign Out
        </button>
      )}
    </div>
  </header>
);

export default Header;
