import React from 'react';

class StreamlifyErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error in Streamlify.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#060913] text-slate-100 flex items-center justify-center p-6 font-sans">
          <div className="max-w-lg w-full rounded-3xl bg-[#0D1326] border border-rose-500/40 p-6 space-y-4 shadow-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/40 text-xs font-bold text-rose-300">
              <span>Streamlify Runtime Recovery</span>
            </div>
            <h1 className="text-xl font-extrabold text-white">Something interrupted the view</h1>
            <p className="text-xs text-slate-300 font-mono bg-[#060913] p-3 rounded-xl border border-slate-800 break-words">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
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
