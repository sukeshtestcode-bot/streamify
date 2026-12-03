import SvgIcon from '../common/SvgIcon.jsx';

const MobileNav = ({ navDestinations, activeTab, onSelectTab }) => (
  <nav
    aria-label="Mobile Navigation"
    style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom, 0px))' }}
    className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0A0F1D]/95 backdrop-blur-md border-t border-slate-800 grid grid-cols-5 pt-1.5"
  >
    {navDestinations.map((nav) => {
      const active = activeTab === nav.id;
      return (
        <button
          key={nav.id}
          type="button"
          onClick={() => onSelectTab(nav.id)}
          aria-current={active ? 'page' : undefined}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-bold cursor-pointer ${
            active ? 'text-sky-400' : 'text-slate-400'
          }`}
        >
          <SvgIcon name={nav.icon} className="w-4 h-4" />
          <span>{nav.label}</span>
        </button>
      );
    })}
  </nav>
);

export default MobileNav;
