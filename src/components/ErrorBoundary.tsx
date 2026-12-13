import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('RHYNEKO ErrorBoundary caught error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#070709] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#111216] border border-white/10 rounded-xl p-8">
            <p className="text-xs font-mono text-[#3B82F6] mb-3">RHYNEKO</p>
            <h1 className="font-display font-bold text-2xl text-white mb-2">
              Connection interrupted.
            </h1>
            <p className="text-sm text-zinc-400 mb-6">
              Reload to reconnect. Your saved trades stay intact.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-xs font-semibold bg-[#1D4ED8] text-white rounded-lg hover:bg-[#2563EB] transition-colors cursor-pointer"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
