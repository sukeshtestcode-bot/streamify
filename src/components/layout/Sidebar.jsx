import SvgIcon from '../common/SvgIcon.jsx';
import StreamlifyLogo from '../common/StreamlifyLogo.jsx';

const Sidebar = ({ navDestinations, activeTab, onSelectTab }) => (
  <aside className="hidden lg:flex lg:w-56 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0a0a0a] border-r border-zinc-800/60 px-4 py-6 z-30">
    <div className="mb-8 px-2">
      <StreamlifyLogo />
    </div>

    <nav className="flex-1 space-y-0.5" aria-label="Primary Navigation">
      {navDestinations.map((nav) => {
        const active = activeTab === nav.id;
        return (
          <button
            key={nav.id}
            type="button"
            onClick={() => onSelectTab(nav.id)}
            aria-current={active ? 'page' : undefined}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded text-sm transition-colors cursor-pointer ${
              active
                ? 'text-white font-medium'
                : 'text-zinc-400 hover:text-zinc-200 font-normal'
            }`}
          >
            <span className="flex items-center gap-3">
              <SvgIcon
                name={nav.icon}
                className={`w-4 h-4 flex-shrink-0 ${active ? 'text-white' : 'text-zinc-500'}`}
              />
              <span>{nav.label}</span>
            </span>
            {typeof nav.badge === 'number' && nav.badge > 0 && (
              <span className="text-[11px] text-zinc-500 tabular-nums">{nav.badge}</span>
            )}
          </button>
        );
      })}
    </nav>
  </aside>
);

export default Sidebar;
