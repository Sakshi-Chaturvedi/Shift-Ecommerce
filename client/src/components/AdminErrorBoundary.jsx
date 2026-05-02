import React from 'react';

class AdminErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Admin Error Boundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[400px] flex flex-col items-center justify-center p-12 bg-surface-container-lowest border border-red-500/20 rounded-lg">
          <span className="material-symbols-outlined text-5xl text-red-500/50 mb-6">dynamic_feed</span>
          <h2 className="font-headline text-xl mb-3 text-on-surface">Something went wrong</h2>
          <p className="font-body text-xs text-outline mb-8 text-center max-w-md leading-relaxed">
            The admin component encountered an unexpected error. This has been logged and we're working on it.
          </p>
          <div className="flex gap-4">
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-primary text-white font-label text-[10px] tracking-widest uppercase hover:bg-primary-dim transition-all shadow-lg"
            >
              Reload Page
            </button>
            <button 
              onClick={() => window.location.href = '/admin'}
              className="px-6 py-3 border border-outline-variant/30 font-label text-[10px] tracking-widest uppercase hover:bg-surface-container transition-all"
            >
              Back to Dashboard
            </button>
          </div>
          {process.env.NODE_ENV === 'development' && (
            <div className="mt-8 p-4 bg-black/10 rounded font-mono text-[10px] text-red-400 w-full overflow-auto max-h-40">
              {this.state.error?.toString()}
            </div>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default AdminErrorBoundary;
