import SvgIcon from '../common/SvgIcon.jsx';
import PosterArtwork from '../common/PosterArtwork.jsx';
import AvailabilityPill from '../common/AvailabilityPill.jsx';

const ContentCard = ({
  item,
  isSaved,
  onToggleWatchlist,
  onOpenDetail,
  availability,
  subscribedProviders,
  onPlayDirect,
}) => {
  const playable = Boolean(item.openLicenseStream && onPlayDirect);
  const trailerAvailable = Boolean((item.trailerKey || item.tmdbId) && onPlayDirect);
  const canPlay = playable || trailerAvailable;

  return (
    <article
      onClick={() => onOpenDetail(item)}
      className="group relative flex flex-col bg-[#121216] rounded-xl overflow-hidden cursor-pointer ring-1 ring-white/[0.07] hover:ring-white/25 hover:-translate-y-0.5 transition-all duration-200 shadow-lg shadow-black/40"
    >
      {/* Poster */}
      <div className="relative aspect-[2/3] overflow-hidden bg-zinc-900">
        <PosterArtwork
          item={item}
          className="w-full h-full transition-transform duration-300 group-hover:scale-105"
        />

        {/* Rating badge */}
        {item.rating > 0 && (
          <span className="absolute top-2 right-2 inline-flex items-center gap-1 text-[11px] font-semibold text-white bg-black/70 backdrop-blur-md border border-white/10 px-1.5 py-0.5 rounded-md tabular-nums">
            <SvgIcon name="star" className="w-2.5 h-2.5 text-amber-400" filled />
            {item.rating.toFixed(1)}
          </span>
        )}

        {/* Hover gradient scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />

        {/* Mobile quick-play pill */}
        {canPlay && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPlayDirect(item);
            }}
            aria-label={playable ? `Play ${item.title}` : `Play trailer for ${item.title}`}
            className="sm:hidden absolute bottom-2 right-2 w-8 h-8 rounded-full bg-black/75 backdrop-blur-md border border-white/20 text-white flex items-center justify-center shadow-lg"
          >
            <SvgIcon name="play" className="w-3.5 h-3.5 ml-0.5" filled />
          </button>
        )}

        {/* Play action on hover (desktop) */}
        {canPlay && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPlayDirect(item);
            }}
            aria-label={playable ? `Play ${item.title}` : `Play trailer for ${item.title}`}
            className="hidden sm:flex absolute inset-0 items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200"
          >
            <div className="w-12 h-12 rounded-full bg-white text-black shadow-xl flex items-center justify-center scale-90 group-hover:scale-100 transition-transform duration-200">
              <SvgIcon name="play" className="w-5 h-5 ml-0.5" filled />
            </div>
          </button>
        )}
      </div>

      {/* Info footer */}
      <div className="p-3 space-y-1.5 flex-1 flex flex-col justify-between bg-[#121216]">
        <div>
          <h3 className="text-[13px] font-semibold text-zinc-100 group-hover:text-white line-clamp-1 leading-snug">
            {item.title}
          </h3>
          <p className="text-[11px] text-zinc-500 mt-0.5 line-clamp-1">
            {item.releaseYear} · {item.genres?.[0] || (item.type === 'series' ? 'Series' : 'Film')}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <AvailabilityPill availability={availability} subscribedProviders={subscribedProviders} />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatchlist(item.id, item);
            }}
            aria-label={isSaved ? 'Remove from My List' : 'Add to My List'}
            title={isSaved ? 'In My List' : 'Add to My List'}
            className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors cursor-pointer border ${
              isSaved
                ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400'
                : 'bg-white/[0.04] border-white/[0.08] text-zinc-400 hover:text-white hover:border-white/25'
            }`}
          >
            <SvgIcon name={isSaved ? 'check' : 'plus'} className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};

export default ContentCard;
