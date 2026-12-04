import SvgIcon from '../common/SvgIcon.jsx';
import StreamlifyLogo from '../common/StreamlifyLogo.jsx';

const Header = ({
  profileInfo,
  subscribedProviders,
  onGoSearch,
  onGoProfile,
}) => (
  <header className="sticky top-0 z-20 bg-[#0a0a0a]/95 border-b border-zinc-800/60 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
    <div className="flex items-center gap-6">
      <div className="lg:hidden">
        <StreamlifyLogo />
      </div>
    </div>

    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onGoSearch}
        aria-label="Search"
        className="w-9 h-9 flex items-center justify-center rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
      >
        <SvgIcon name="search" className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={onGoProfile}
        aria-label="Profile"
        className="w-8 h-8 rounded-full bg-zinc-700 hover:bg-zinc-600 flex items-center justify-center text-xs font-semibold text-white cursor-pointer transition-colors"
      >
        {profileInfo.displayName.slice(0, 2).toUpperCase()}
      </button>
    </div>
  </header>
);

export default Header;
