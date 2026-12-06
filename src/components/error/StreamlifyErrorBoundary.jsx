import React from 'react';

class StreamlifyErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error in Streamallfy.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#09090b] text-zinc-100 flex items-center justify-center p-6 font-sans">
          <div className="max-w-lg w-full rounded-2xl bg-[#121216] border border-rose-500/35 p-6 space-y-4 shadow-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/35 text-xs font-semibold text-rose-300">
              <span>Streamallfy Runtime Recovery</span>
            </div>
            <h1 className="text-xl font-extrabold text-white">Something interrupted the view</h1>
            <p className="text-xs text-zinc-300 font-mono bg-[#09090b] p-3 rounded-xl border border-white/[0.08] break-words">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer transition-colors"
            >
              Recover Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default StreamlifyErrorBoundary;
