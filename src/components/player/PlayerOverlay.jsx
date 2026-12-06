import { useState, useRef, useCallback, useEffect } from 'react';
import SvgIcon from '../common/SvgIcon.jsx';
import { PROVIDER_BY_ID } from '../../data/providerDirectory.js';
import { buildTitleLaunchUrl } from '../../services/providerLaunch.js';

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

const PlayerOverlay = ({ playback, onClose }) => {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const hideTimer = useRef(null);

  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [error, setError] = useState('');

  const item = playback?.item;
  const stream = item?.openLicenseStream;
  const trailerKey = playback?.trailerKey;
  const isDirect = Boolean(stream);
  const isTrailer = Boolean(trailerKey && !stream);
  const provider = playback?.provider;

  const showControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) setControlsVisible(false);
    }, 3000);
  }, []);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => setError('Playback blocked by the browser. Try again.'));
    else v.pause();
    showControls();
  }, [showControls]);

  const seek = useCallback(
    (seconds) => {
      const v = videoRef.current;
      if (!v) return;
      v.currentTime = Math.min(Math.max(0, v.currentTime + seconds), v.duration || 0);
      showControls();
    },
    [showControls]
  );

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) await el.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      // Fullscreen may be denied in embedded contexts
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!item) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !document.fullscreenElement) onClose();
      else if ((e.key === ' ' || e.key === 'k') && isDirect) {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowRight' && isDirect) seek(10);
      else if (e.key === 'ArrowLeft' && isDirect) seek(-10);
      else if (e.key === 'f') toggleFullscreen();
      else if (e.key === 'm' && isDirect) {
        const v = videoRef.current;
        if (v) {
          v.muted = !v.muted;
          setMuted(v.muted);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose, isDirect, togglePlay, seek, toggleFullscreen]);

  useEffect(() => {
    if (item) {
      setError('');
      showControls();
    }
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [item, showControls]);

  if (!item) return null;

  if (playback?.loading) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Loading player"
        className="fixed inset-0 z-[10006] bg-black/95 backdrop-blur-md flex flex-col items-center justify-center gap-4"
      >
        <div className="w-12 h-12 rounded-full border-4 border-zinc-800 border-t-[#e50914] animate-spin" />
        <p className="text-xs text-zinc-400">Loading trailer for {item.title}…</p>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-zinc-200 cursor-pointer"
        >
          Cancel
        </button>
      </div>
    );
  }

  const progressPct = duration > 0 ? (progress / duration) * 100 : 0;
  const providerId = playback?.offer?.provider_id || provider?.provider_id;
  const launchUrl = providerId ? buildTitleLaunchUrl(providerId, item.title, 'web') : '';
  const launchApproved =
    Boolean(launchUrl) &&
    (() => {
      try {
        const parsed = new URL(launchUrl);
        const p = providerId ? PROVIDER_BY_ID[providerId] : null;
        return p && p.approved_domains.includes(parsed.hostname.toLowerCase());
      } catch {
        return false;
      }
    })();

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Playing ${item.title}`}
      onMouseMove={showControls}
      onTouchStart={showControls}
      className="fixed inset-0 z-[10006] bg-black flex flex-col"
    >
      {/* Title bar */}
      <div
        className={`absolute top-0 inset-x-0 z-20 px-4 sm:px-6 py-4 bg-gradient-to-b from-black/95 via-black/75 to-transparent flex items-center justify-between gap-3 transition-opacity duration-200 ${
          controlsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                isDirect
                  ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                  : 'bg-[#e50914]/20 border-[#e50914]/40 text-red-200'
              }`}
            >
              {isDirect ? 'Playing in Streamallfy' : 'Official Trailer'}
            </span>
            {isDirect && stream.license && (
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-semibold text-zinc-200">
                {stream.license}
              </span>
            )}
          </div>
          <h2 className="text-sm sm:text-base font-bold text-white mt-1.5 truncate">
            {item.title}{' '}
            <span className="font-normal text-zinc-400">{item.releaseYear ? `(${item.releaseYear})` : ''}</span>
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Player"
          className="min-h-[44px] min-w-[44px] flex-shrink-0 rounded-full bg-black/70 hover:bg-black border border-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
        >
          <SvgIcon name="x" className="w-5 h-5" />
        </button>
      </div>

      {/* Playback surface */}
      {isDirect ? (
        <div className="flex-1 flex items-center justify-center cursor-pointer" onClick={togglePlay}>
          <video
            ref={videoRef}
            src={stream.url}
            controls={false}
            playsInline
            autoPlay
            className="w-full h-full max-h-screen object-contain"
            onLoadedMetadata={(e) => setDuration(e.target.duration)}
            onTimeUpdate={(e) => setProgress(e.target.currentTime)}
            onPlay={() => {
              setPlaying(true);
              showControls();
            }}
            onPause={() => {
              setPlaying(false);
              setControlsVisible(true);
            }}
            onEnded={() => {
              setPlaying(false);
              setControlsVisible(true);
            }}
            onError={() => setError('The stream could not be loaded. Check your connection and try again.')}
          />
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <div className="w-full max-w-5xl aspect-video">
            <iframe
              key={trailerKey}
              src={`https://www.youtube-nocookie.com/embed/${trailerKey}?autoplay=1&rel=0&modestbranding=1`}
              title={`${item.title} trailer`}
              allow="autoplay; encrypted-media; fullscreen"
              allowFullScreen
              className="w-full h-full rounded-2xl ring-1 ring-white/10"
            />
          </div>
        </div>
      )}

      {/* Control bar (direct streams only) */}
      {isDirect && (
        <div
          className={`absolute bottom-0 inset-x-0 z-20 px-4 sm:px-6 pb-5 pt-12 bg-gradient-to-t from-black/95 via-black/75 to-transparent transition-opacity duration-200 ${
            controlsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {error && (
            <div className="mb-3 px-3.5 py-2.5 rounded-xl bg-rose-950/75 border border-rose-500/40 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div
            role="slider"
            aria-label="Seek"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(progress)}
            tabIndex={0}
            onClick={(e) => {
              const v = videoRef.current;
              if (!v || !duration) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
              v.currentTime = ratio * duration;
              showControls();
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') seek(10);
              if (e.key === 'ArrowLeft') seek(-10);
            }}
            className="h-2 w-full rounded-full bg-white/20 cursor-pointer mb-3.5 overflow-hidden"
          >
            <div
              className="h-2 rounded-full bg-[#e50914] pointer-events-none"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => seek(-10)}
                aria-label="Rewind 10 seconds"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-white hover:bg-white/10 cursor-pointer"
              >
                <SvgIcon name="chevronLeft" className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? 'Pause' : 'Play'}
                className="min-h-[52px] min-w-[52px] flex items-center justify-center rounded-full bg-white text-black hover:bg-zinc-200 cursor-pointer transition-colors"
              >
                <SvgIcon name={playing ? 'pause' : 'play'} className={playing ? 'w-4 h-4' : 'w-5 h-5 ml-0.5'} filled />
              </button>
              <button
                type="button"
                onClick={() => seek(10)}
                aria-label="Forward 10 seconds"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-white hover:bg-white/10 cursor-pointer"
              >
                <SvgIcon name="chevronRight" className="w-5 h-5" />
              </button>
              <span className="text-xs font-mono text-zinc-200 tabular-nums ml-1">
                {formatTime(progress)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const v = videoRef.current;
                  const val = Number(e.target.value);
                  setVolume(val);
                  setMuted(val === 0);
                  if (v) {
                    v.volume = val;
                    v.muted = val === 0;
                  }
                }}
                aria-label="Volume"
                className="w-20 sm:w-24"
              />
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit full screen' : 'Enter full screen'}
                className="min-h-[44px] px-3 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-[11px] font-semibold cursor-pointer"
              >
                {isFullscreen ? 'Exit Full' : 'Full Screen'}
              </button>
            </div>
          </div>

          <p className="text-[10px] text-zinc-400 mt-3 font-mono">
            {stream.attribution} · Space/K play · ←/→ seek 10s · F full screen · M mute · Esc close
          </p>
        </div>
      )}

      {/* Trailer-mode footer */}
      {isTrailer && (
        <div
          className={`absolute bottom-0 inset-x-0 z-20 px-4 sm:px-6 pb-5 pt-10 bg-gradient-to-t from-black/95 to-transparent transition-opacity duration-200 ${
            controlsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <p className="text-xs text-zinc-300 max-w-3xl mb-3">
            Full title streams on {provider?.name || 'your service'} are DRM-protected and play in their certified
            player. Open {provider?.name || 'the service'} with this title pre-loaded below.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {launchApproved ? (
              <a
                href={launchUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#e50914] hover:bg-[#f6121d] text-xs font-bold text-white cursor-pointer transition-colors"
              >
                <SvgIcon name="play" className="w-4 h-4" filled />
                <span>Watch &ldquo;{item.title}&rdquo; on {provider.name}</span>
                <SvgIcon name="external" className="w-3.5 h-3.5" />
              </a>
            ) : (
              <span className="text-[11px] text-rose-300">
                No authorized launch URL for this title&rsquo;s provider.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PlayerOverlay;
