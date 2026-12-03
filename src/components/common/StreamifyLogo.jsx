import SvgIcon from './SvgIcon.jsx';

const StreamifyLogo = () => (
  <div className="flex items-center gap-2.5 select-none">
    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-600/30 border border-sky-300/30">
      <SvgIcon name="play" className="w-4 h-4 text-white ml-0.5" filled />
    </div>
    <div className="leading-none">
      <span className="block text-base font-black tracking-wider text-white">STREAMIFY</span>
      <span className="block text-[9px] font-bold tracking-[0.2em] text-sky-400 mt-0.5">
        ONE APP. EVERY STREAM.
      </span>
    </div>
  </div>
);

export default StreamifyLogo;
