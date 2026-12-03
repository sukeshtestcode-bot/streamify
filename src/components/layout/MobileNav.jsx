import SvgIcon from '../common/SvgIcon.jsx';

const MobileNav = ({ navDestinations, activeTab, onSelectTab }) => (
  <nav
    aria-label="Mobile Navigation"
    style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom, 0px))' }}
    className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0a0a0a]/98 border-t border-zinc-800/60 grid grid-cols-5"
  >
    {navDestinations.map((nav) => {
      const active = activeTab === nav.id;
      return (
        <button
          key={nav.id}
          type="button"
          onClick={() => onSelectTab(nav.id)}
          aria-current={active ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] font-medium cursor-pointer transition-colors ${
            active ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <SvgIcon name={nav.icon} className="w-5 h-5" />
          <span>{nav.label}</span>
        </button>
      );
    })}
  </nav>
);

export default MobileNav;
