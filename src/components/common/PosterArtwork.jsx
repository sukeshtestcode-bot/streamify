import { useState } from 'react';
import { posterUrl } from '../../services/dataSources.js';

function GenreEmblem({ genres = [], accent = '#38bdf8' }) {
  const primary = genres[0] || 'Drama';
  if (primary === 'Science Fiction') {
    return (
      <svg viewBox="0 0 120 120" className="w-28 h-28 opacity-25" fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="44" stroke={accent} strokeWidth="1.2" strokeDasharray="4 4" />
        <ellipse cx="60" cy="60" rx="52" ry="18" transform="rotate(-24 60 60)" stroke="white" strokeWidth="1.2" />
        <circle cx="60" cy="60" r="14" fill={accent} fillOpacity="0.35" />
      </svg>
    );
  }
  if (primary === 'Thriller' || primary === 'Horror') {
    return (
      <svg viewBox="0 0 120 120" className="w-28 h-28 opacity-25" fill="none" aria-hidden="true">
        <polygon points="60,12 106,96 14,96" stroke={accent} strokeWidth="1.4" />
        <polygon points="60,28 92,86 28,86" stroke="white" strokeWidth="1" strokeOpacity="0.6" />
        <circle cx="60" cy="68" r="7" fill={accent} fillOpacity="0.5" />
      </svg>
    );
  }
  if (primary === 'Animation' || primary === 'Family') {
    return (
      <svg viewBox="0 0 120 120" className="w-28 h-28 opacity-25" fill="none" aria-hidden="true">
        <path d="M60 14L68 46L100 54L68 62L60 94L52 62L20 54L52 46L60 14Z" stroke={accent} strokeWidth="1.4" fill={accent} fillOpacity="0.2" />
        <circle cx="90" cy="28" r="5" fill="white" fillOpacity="0.5" />
        <circle cx="30" cy="84" r="3" fill="white" fillOpacity="0.4" />
      </svg>
    );
  }
  if (primary === 'Documentary') {
    return (
      <svg viewBox="0 0 120 120" className="w-28 h-28 opacity-25" fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="40" stroke={accent} strokeWidth="1.4" />
        <circle cx="60" cy="60" r="24" stroke="white" strokeWidth="1.2" strokeOpacity="0.7" />
        <circle cx="60" cy="60" r="8" fill={accent} fillOpacity="0.55" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 120" className="w-28 h-28 opacity-20" fill="none" aria-hidden="true">
      <rect x="20" y="20" width="80" height="80" rx="14" stroke={accent} strokeWidth="1.3" />
      <circle cx="60" cy="60" r="22" stroke="white" strokeWidth="1.2" />
    </svg>
  );
}

const PosterArtwork = ({ item, className = '', showBadge = true }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const imgSrc = item?.posterPath && !imgFailed ? posterUrl(item.posterPath, 'w342') : null;
  const c1 = item?.art?.c1 || '#121216';
  const c2 = item?.art?.c2 || '#27272a';
  const c3 = item?.art?.c3 || '#e50914';

  if (imgSrc) {
    return (
      <div className={`relative overflow-hidden bg-zinc-900 ${className}`}>
        <img
          src={imgSrc}
          alt={item?.title || ''}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  const formatBadge = item?.openLicenseStream
    ? 'FREE · CC'
    : item?.type === 'series'
    ? 'SERIES'
    : item?.type === 'documentary'
    ? 'DOC'
    : 'FILM';

  return (
    <div
      style={{
        background: `radial-gradient(circle at 80% 18%, ${c3}38 0%, transparent 52%), linear-gradient(155deg, ${c1} 0%, ${c2} 60%, #09090b 100%)`,
      }}
      className={`relative overflow-hidden flex flex-col justify-between p-3 select-none ${className}`}
    >
      {/* Subtle geometric texture */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.9) 0.75px, transparent 0.75px)',
          backgroundSize: '12px 12px',
        }}
      />

      {/* Ambient emblem */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <GenreEmblem genres={item?.genres} accent={c3} />
      </div>

      {/* Top row */}
      <div className="relative z-10 flex items-center justify-between gap-1">
        {showBadge ? (
          <span className="px-1.5 py-0.5 rounded bg-black/45 backdrop-blur-sm border border-white/10 text-[9px] font-bold tracking-wider uppercase text-zinc-200">
            {formatBadge}
          </span>
        ) : (
          <span />
        )}
      </div>

      {/* Bottom title treatment */}
      <div className="relative z-10 pt-4 bg-gradient-to-t from-black/80 via-black/35 to-transparent -mx-3 -mb-3 px-3 pb-3">
        {item?.genres?.[0] && (
          <p className="text-[9px] font-semibold uppercase tracking-widest text-white/60 mb-0.5">
            {item.genres[0]}
          </p>
        )}
        <p className="text-[13px] font-extrabold text-white line-clamp-3 leading-tight tracking-tight drop-shadow">
          {item?.title}
        </p>
        {item?.releaseYear > 0 && (
          <p className="text-[10px] text-white/55 mt-1 tabular-nums">{item.releaseYear}</p>
        )}
      </div>
    </div>
  );
};

export default PosterArtwork;
