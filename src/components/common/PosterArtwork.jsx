import { posterUrl } from '../../services/dataSources.js';

const PosterArtwork = ({ item, className = '' }) => {
  const c1 = item?.art?.c1 || '#091124';
  const c2 = item?.art?.c2 || '#1D4ED8';
  const c3 = item?.art?.c3 || '#7C3AED';
  const imgSrc = item?.posterPath ? posterUrl(item.posterPath, 'w342') : null;

  return (
    <div
      style={{ background: `linear-gradient(145deg, ${c1} 0%, ${c2} 58%, ${c3} 100%)` }}
      className={`relative overflow-hidden flex flex-col justify-between ${className}`}
    >
      {imgSrc ? (
        <img
          src={imgSrc}
          alt={item?.title || 'Poster'}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
      ) : (
        <div
          className="absolute -right-6 -top-6 w-28 h-28 rounded-full opacity-25 blur-xl pointer-events-none"
          style={{ backgroundColor: c3 }}
        />
      )}
      <div className="relative z-10 flex items-center justify-between p-3">
        <span className="px-1.5 py-0.5 rounded bg-black/60 border border-white/15 text-[9px] font-bold uppercase tracking-wider text-white/90">
          {item?.source === 'tmdb_live' || item?.source === 'tmdb_verified' ? 'TMDB' : 'CATALOG'}
        </span>
      </div>
      {!imgSrc && (
        <div className="relative z-10 p-3">
          <p className="text-xs font-extrabold text-white/95 line-clamp-2 drop-shadow">{item?.title}</p>
        </div>
      )}
    </div>
  );
};

export default PosterArtwork;
