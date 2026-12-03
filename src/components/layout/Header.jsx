import SvgIcon from '../common/SvgIcon.jsx';
import StreamifyLogo from '../common/StreamifyLogo.jsx';

const Header = ({
  profileInfo,
  subscribedProviders,
  onOpenLaunchHub,
  onGoSearch,
  onGoAi,
  onGoProfile,
}) => (
  <header className="sticky top-0 z-20 bg-[#060913]/90 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-8 py-3 flex items-center justify-between gap-3">
    <div className="flex items-center gap-3">
      <div className="lg:hidden">
        <StreamifyLogo />
      </div>
      <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400">
        <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 font-bold text-sky-300">
          US MARKET
        </span>
        <span>{subscribedProviders.length} Active Services</span>
        <span>·</span>
        <span className="text-emerald-400 font-semibold">Phase 7 Launch Ready</span>
      </div>
    </div>

    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onOpenLaunchHub}
        className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-xs font-bold text-sky-200 cursor-pointer"
      >
        <SvgIcon name="rocket" className="w-3.5 h-3.5 text-sky-300" />
        <span className="hidden sm:inline">Launch Hub</span>
      </button>
      <button
        type="button"
        onClick={onGoSearch}
        aria-label="Quick Search"
        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#0D1326] hover:bg-slate-800 border border-slate-800 text-slate-300 cursor-pointer"
      >
        <SvgIcon name="search" className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={onGoAi}
        className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/40 text-xs font-bold text-violet-200 cursor-pointer"
      >
        <SvgIcon name="sparkles" className="w-3.5 h-3.5 text-violet-300" />
        <span className="hidden sm:inline">Streamify AI</span>
      </button>
      <button
        type="button"
        onClick={onGoProfile}
        aria-label="Open Profile and Settings"
        className="inline-flex items-center gap-2 min-h-[44px] px-3 py-1.5 rounded-xl bg-[#0D1326] hover:bg-slate-800 border border-slate-800 text-xs font-bold text-white cursor-pointer"
      >
        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-[10px] font-black">
          {profileInfo.displayName.slice(0, 2).toUpperCase()}
        </div>
        <span className="hidden sm:inline">{profileInfo.displayName}</span>
      </button>
    </div>
  </header>
);

export default Header;
