import { posterUrl } from '../../services/dataSources.js';

const PosterArtwork = ({ item, className = '' }) => {
  const imgSrc = item?.posterPath ? posterUrl(item.posterPath, 'w342') : null;
  const c1 = item?.art?.c1 || '#141414';
  const c2 = item?.art?.c2 || '#1f1f1f';

  if (imgSrc) {
    return (
      <div className={`relative overflow-hidden bg-zinc-900 ${className}`}>
        <img
          src={imgSrc}
          alt={item?.title || ''}
          loading="lazy"
          className="w-full h-full object-cover"
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
      </div>
    );
  }

  return (
    <div
      style={{ background: `linear-gradient(160deg, ${c1} 0%, ${c2} 100%)` }}
      className={`relative overflow-hidden flex items-end p-3 ${className}`}
    >
      <p className="text-sm font-medium text-white/80 line-clamp-3 leading-snug">{item?.title}</p>
    </div>
  );
};

export default PosterArtwork;
