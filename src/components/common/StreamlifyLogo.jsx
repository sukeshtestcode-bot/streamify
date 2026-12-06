const StreamlifyLogo = ({ size = 'md' }) => {
  const isSm = size === 'sm';
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <span
        className={`relative inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-zinc-900 to-black ring-2 ring-white/20 shadow-lg shadow-[#e50914]/15 ${
          isSm ? 'w-9 h-9' : 'w-11 h-11'
        }`}
      >
        {/* Option 5: Faceted Prism — matched 1-to-1 with Stream / all / fy */}
        <svg
          viewBox="0 0 32 32"
          className={isSm ? 'w-6 h-6' : 'w-7 h-7'}
          fill="none"
          aria-hidden="true"
        >
          <polygon points="16,2 3,11 16,17.5" fill="#ffffff" />
          <polygon points="16,2 29,11 16,17.5" fill="#e50914" />
          <polygon points="29,11 16,17.5 16,30" fill="#fda4af" />
          <polygon points="3,11 16,17.5 16,30" fill="#ffffff" fillOpacity="0.3" />
        </svg>
      </span>
      <span
        className={`font-extrabold tracking-tight leading-none ${
          isSm ? 'text-xl' : 'text-2xl'
        }`}
      >
        <span className="text-white">Stream</span>
        <span className="text-[#e50914]">all</span>
        <span className="text-[#fda4af]">fy</span>
      </span>
    </div>
  );
};

export default StreamlifyLogo;
