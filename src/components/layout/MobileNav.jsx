import SvgIcon from '../common/SvgIcon.jsx';

const MobileNav = ({ navDestinations, activeTab, onSelectTab }) => (
  <nav
    aria-label="Mobile Navigation"
    style={{
      paddingBottom: 'max(0.4rem, env(safe-area-inset-bottom, 0px))',
      gridTemplateColumns: `repeat(${navDestinations.length}, minmax(0, 1fr))`,
    }}
    className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#09090b]/90 backdrop-blur-xl border-t border-white/[0.08] grid px-1"
  >
    {navDestinations.map((nav) => {
      const active = activeTab === nav.id;
      return (
        <button
          key={nav.id}
          type="button"
          onClick={() => onSelectTab(nav.id)}
          aria-current={active ? 'page' : undefined}
          className={`relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium cursor-pointer transition-colors ${
            active ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          {active && (
            <span className="absolute top-0 inset-x-3 h-0.5 rounded-b-full bg-[#e50914]" />
          )}
          <div className="relative">
            <SvgIcon
              name={nav.icon}
              className={`w-5 h-5 ${active ? 'text-[#e50914]' : ''}`}
            />
            {typeof nav.badge === 'number' && nav.badge > 0 && (
              <span className="absolute -top-1 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#e50914] text-[9px] font-bold text-white flex items-center justify-center tabular-nums">
                {nav.badge}
              </span>
            )}
          </div>
          <span className="truncate max-w-full px-0.5">{nav.label}</span>
        </button>
      );
    })}
  </nav>
);

export default MobileNav;
