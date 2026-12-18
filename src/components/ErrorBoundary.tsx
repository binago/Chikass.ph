import React from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  variant?: 'page' | 'section';
  fallbackTitle?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorCount: number;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorCount: 0 };
  }

  static getDerivedStateFromError(): Partial<ErrorBoundaryState> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[CHIKAS Anti-Crash Guard]', error, info.componentStack);
  }

  private handleRecover = () => {
    this.setState((prev) => ({
      hasError: false,
      errorCount: prev.errorCount + 1,
    }));
    this.props.onReset?.();
  };

  private handleFullReload = () => {
    try {
      window.location.reload();
    } catch {
      this.handleRecover();
    }
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.props.variant === 'section') {
      return (
        <div className="w-full rounded-2xl border border-amber-500/40 bg-[#121622] p-5 text-center space-y-3 my-2">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 mx-auto flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white">
              {this.props.fallbackTitle || 'Section Protected from Crash'}
            </h3>
            <p className="text-xs text-slate-400">
              Nagka-temporary glitch ang bahaging ito at awtomatikong na-isolate para hindi mag-crash ang buong website.
            </p>
          </div>
          <button
            type="button"
            onClick={this.handleRecover}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-black cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry View</span>
          </button>
        </div>
      );
    }

    return (
      <div className="min-h-[100dvh] w-full bg-[#09090b] text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-3xl border border-yellow-500/35 bg-[#141310] p-6 sm:p-8 text-center space-y-4 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-yellow-400/15 border border-yellow-400/40 text-yellow-300 mx-auto flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg sm:text-xl font-black text-white">
              CHIKAS.PH Anti-Crash Recovery
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              May na-detect na temporary error at na-protekta ang system. Pindutin ang button sa ibaba para bumalik agad.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {this.state.errorCount < 2 && (
              <button
                type="button"
                onClick={this.handleRecover}
                className="px-4 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Resume Safely</span>
              </button>
            )}
            <button
              type="button"
              onClick={this.handleFullReload}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      </div>
    );
  }
}
