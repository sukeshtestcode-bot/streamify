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
  const trailerAvailable = Boolean(item.tmdbId && onPlayDirect);
  const canPlay = playable || trailerAvailable;

  return (
    <article className="group relative flex flex-col bg-[#141414] rounded overflow-hidden cursor-pointer"
      onClick={() => onOpenDetail(item)}
    >
      {/* Poster */}
      <div className="relative aspect-[2/3] overflow-hidden bg-zinc-900">
        <PosterArtwork item={item} className="w-full h-full transition-transform duration-300 group-hover:scale-105" />

        {/* Rating — only element overlaid on poster */}
        {item.rating > 0 && (
          <span className="absolute top-2 right-2 text-[11px] font-semibold text-white bg-black/70 px-1.5 py-0.5 rounded-sm">
            {item.rating.toFixed(1)}
          </span>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-200" />

        {/* Play button on hover */}
        {canPlay && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onPlayDirect(item); }}
            aria-label={playable ? 'Play' : 'Play trailer'}
            className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          >
            <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
              <SvgIcon name="play" className="w-5 h-5 text-black ml-0.5" filled />
            </div>
          </button>
        )}
      </div>

      {/* Info */}
      <div className="p-2.5 space-y-1 flex-1">
        <h3 className="text-[13px] font-medium text-white line-clamp-1 leading-snug">
          {item.title}
        </h3>
        <div className="flex items-center justify-between gap-2">
          <AvailabilityPill availability={availability} subscribedProviders={subscribedProviders} />
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onToggleWatchlist(item.id, item); }}
            aria-label={isSaved ? 'Remove from list' : 'Add to list'}
            className="text-zinc-400 hover:text-white transition-colors flex-shrink-0"
          >
            <SvgIcon name={isSaved ? 'check' : 'plus'} className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};

export default ContentCard;
