import SvgIcon from '../common/SvgIcon.jsx';
import StreamifyLogo from '../common/StreamifyLogo.jsx';
import { formatPriceCents } from '../../utils/format.js';

const Sidebar = ({ navDestinations, activeTab, onSelectTab, onOpenLaunchHub, subMetrics, onGoProfile }) => (
  <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0A0F1D] border-r border-slate-800/80 p-5 justify-between z-30">
    <div className="space-y-7">
      <StreamifyLogo />
      <nav className="space-y-1.5" aria-label="Primary Navigation">
        {navDestinations.map((nav) => {
          const active = activeTab === nav.id;
          return (
            <button
              key={nav.id}
              type="button"
              onClick={() => onSelectTab(nav.id)}
              aria-current={active ? 'page' : undefined}
              className={`w-full min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-blue-600/25 to-violet-600/25 border border-sky-500/45 text-white shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/70'
              }`}
            >
              <span className="flex items-center gap-3">
                <SvgIcon name={nav.icon} className={`w-4 h-4 ${active ? 'text-sky-400' : ''}`} />
                <span>{nav.label}</span>
              </span>
              {typeof nav.badge === 'number' && (
                <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[11px] font-extrabold text-sky-300">
                  {nav.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>

    <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
      <button
        type="button"
        onClick={onOpenLaunchHub}
        className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600/20 to-violet-600/20 hover:from-blue-600/30 hover:to-violet-600/30 border border-sky-500/40 text-xs font-extrabold text-sky-200 cursor-pointer"
      >
        <SvgIcon name="rocket" className="w-4 h-4 text-sky-400" />
        <span>Launch Readiness Hub</span>
      </button>

      <div className="p-3 rounded-2xl bg-[#0D1326] border border-slate-800 space-y-1">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Active Monthly Spend</div>
        <div className="text-base font-black text-white">
          {formatPriceCents(subMetrics.primary.monthlyCents, subMetrics.primary.currency)}{' '}
          <span className="text-xs font-bold text-sky-400">{subMetrics.primary.currency}/mo</span>
        </div>
        <button
          type="button"
          onClick={onGoProfile}
          className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300 cursor-pointer"
        >
          Manage Subscriptions →
        </button>
      </div>
    </div>
  </aside>
);

export default Sidebar;
