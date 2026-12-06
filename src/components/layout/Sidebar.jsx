import SvgIcon from '../common/SvgIcon.jsx';
import StreamlifyLogo from '../common/StreamlifyLogo.jsx';
import { formatPriceCents } from '../../utils/format.js';

const Sidebar = ({
  navDestinations,
  activeTab,
  onSelectTab,
  onOpenLaunchHub,
  subMetrics,
  onGoProfile,
  currentUser,
  onLogout,
}) => {
  const monthlyCents = subMetrics?.primary?.monthlyCents || 0;
  const currency = subMetrics?.primary?.currency || 'USD';

  return (
    <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 bg-[#09090b] border-r border-white/[0.06] px-4 py-6 z-30">
      <div className="mb-8 px-2">
        <StreamlifyLogo />
      </div>

      <nav className="flex-1 space-y-1" aria-label="Primary Navigation">
        {navDestinations.map((nav) => {
          const active = activeTab === nav.id;
          return (
            <button
              key={nav.id}
              type="button"
              onClick={() => onSelectTab(nav.id)}
              aria-current={active ? 'page' : undefined}
              className={`group relative w-full min-h-[44px] flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${
                active
                  ? 'bg-white/[0.09] text-white font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] font-medium'
              }`}
            >
              {active && (
                <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-[#e50914]" />
              )}
              <span className="flex items-center gap-3">
                <SvgIcon
                  name={nav.icon}
                  className={`w-4 h-4 flex-shrink-0 transition-colors ${
                    active ? 'text-[#e50914]' : 'text-zinc-500 group-hover:text-zinc-300'
                  }`}
                />
                <span>{nav.label}</span>
              </span>
              {typeof nav.badge === 'number' && nav.badge > 0 && (
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full tabular-nums font-semibold ${
                    active
                      ? 'bg-white/15 text-white'
                      : 'bg-white/[0.06] text-zinc-400'
                  }`}
                >
                  {nav.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="space-y-2.5 pt-4 border-t border-white/[0.06]">
        {subMetrics && (
          <button
            type="button"
            onClick={onGoProfile}
            className="w-full text-left p-3.5 rounded-2xl bg-[#121216] hover:bg-[#18181d] border border-white/[0.07] transition-colors cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-zinc-400">Monthly Spend</span>
              <span className="text-[10px] font-semibold text-emerald-400">Manage →</span>
            </div>
            <div className="text-lg font-bold text-white tabular-nums">
              {formatPriceCents(monthlyCents, currency)}
              <span className="text-xs font-normal text-zinc-500"> /mo</span>
            </div>
          </button>
        )}

        {onOpenLaunchHub && (
          <button
            type="button"
            onClick={onOpenLaunchHub}
            className="w-full min-h-[40px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer"
          >
            <SvgIcon name="shield" className="w-4 h-4 text-zinc-500" />
            <span>Launch &amp; Privacy Hub</span>
          </button>
        )}

        {currentUser && (
          <div className="flex items-center justify-between gap-2 px-2 pt-1">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-zinc-200 truncate">@{currentUser.username}</div>
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">{currentUser.role}</div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/10 border border-white/[0.08] text-[11px] font-semibold text-zinc-300 hover:text-white cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
