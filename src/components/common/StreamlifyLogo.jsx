const StreamlifyLogo = ({ size = 'md' }) => {
  if (size === 'sm') {
    return (
      <span className="text-[#e50914] font-bold text-lg tracking-tight select-none">
        streamlify
      </span>
    );
  }
  return (
    <div className="select-none">
      <span className="text-[#e50914] font-semibold text-xl tracking-tight">streamlify</span>
    </div>
  );
};

export default StreamlifyLogo;
