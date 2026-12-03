import SvgIcon from '../common/SvgIcon.jsx';
import PosterArtwork from '../common/PosterArtwork.jsx';
import AvailabilityPill from '../common/AvailabilityPill.jsx';

const ContentCard = ({ item, isSaved, onToggleWatchlist, onOpenDetail, availability, subscribedProviders, onPlayDirect }) => {
  const playable = Boolean(item.openLicenseStream && onPlayDirect);
  const trailerAvailable = Boolean(item.tmdbId && onPlayDirect);
  return (
  <article className="group rounded-2xl bg-[#0D1326] border border-slate-800/90 hover:border-sky-500/60 overflow-hidden transition-all duration-200 flex flex-col justify-between shadow-lg">
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpenDetail(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenDetail(item);
        }
      }}
      className="cursor-pointer focus:outline-none"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-slate-900">
        <PosterArtwork item={item} className="w-full h-full group-hover:scale-105 transition-transform duration-300" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D1326] via-transparent to-black/30 pointer-events-none" />
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1 pointer-events-none">
          <span className="px-2 py-0.5 rounded-md bg-black/75 border border-white/15 text-[10px] font-bold uppercase text-sky-300">
            {item.type === 'series' ? 'TV' : item.type === 'documentary' ? 'Doc' : 'Movie'}
          </span>
          <div className="flex items-center gap-1">
            {playable && (
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/80 text-[10px] font-bold uppercase text-white">
                ▶ Play
              </span>
            )}
            {trailerAvailable && (
              <span className="px-2 py-0.5 rounded-md bg-sky-500/75 text-[10px] font-bold uppercase text-white">
                ▶ Trailer
              </span>
            )}
            {item.rating > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/75 text-[10px] font-bold text-amber-300">
                <SvgIcon name="star" className="w-2.5 h-2.5 text-amber-400" filled />
                <span>{item.rating.toFixed(1)}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="p-3.5 space-y-1.5">
        <h3 className="text-sm font-extrabold text-white group-hover:text-sky-300 line-clamp-1 transition-colors">
          {item.title}
        </h3>
        <p className="text-[11px] text-slate-400">
          {item.releaseYear} · {(item.genres || []).slice(0, 2).join(', ')}
        </p>
        <div className="pt-1">
          <AvailabilityPill availability={availability} subscribedProviders={subscribedProviders} />
        </div>
      </div>
    </div>

    <div className="px-3.5 pb-3.5 pt-1 flex items-center justify-between gap-2">
      {playable ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPlayDirect(item);
          }}
          className="flex-1 min-h-[44px] py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-500 hover:to-sky-500 border border-emerald-400/40 text-xs font-bold text-white transition-colors cursor-pointer"
        >
          ▶ Play in Streamify
        </button>
      ) : trailerAvailable ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPlayDirect(item);
          }}
          className="flex-1 min-h-[44px] py-2 px-3 rounded-xl bg-gradient-to-r from-sky-600 to-violet-600 hover:from-sky-500 hover:to-violet-500 border border-sky-400/40 text-xs font-bold text-white transition-colors cursor-pointer"
        >
          ▶ Play Trailer
        </button>
      ) : (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenDetail(item);
          }}
          className="flex-1 min-h-[44px] py-2 px-3 rounded-xl bg-slate-900 hover:bg-blue-600 border border-slate-700/80 hover:border-sky-400/50 text-xs font-bold text-slate-100 hover:text-white transition-colors cursor-pointer"
        >
          Open Details
        </button>
      )}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleWatchlist(item.id, item);
        }}
        aria-label={isSaved ? `Remove ${item.title} from My List` : `Add ${item.title} to My List`}
        aria-pressed={isSaved}
        className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
          isSaved
            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
            : 'bg-blue-600/20 hover:bg-blue-600/35 border-blue-500/40 text-sky-300'
        }`}
      >
        <SvgIcon name={isSaved ? 'check' : 'plus'} className="w-4 h-4" />
      </button>
    </div>
  </article>
  );
};

export default ContentCard;
