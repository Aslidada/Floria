import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  sectionName?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Calm, kid-friendly React Error Boundary matching Taxonomy Explorer's warm parchment
 * design system so an unexpected runtime error never white-screens the app.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error(`[ErrorBoundary:${this.props.sectionName ?? 'App'}]`, error, info.componentStack);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          data-testid="error-boundary-fallback"
          className="my-8 mx-auto max-w-lg rounded-3xl bg-white border border-[#E6DFC8] p-8 text-center space-y-4 shadow-xs"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 mx-auto flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold text-[#172B24]">
              Something hiccuped{this.props.sectionName ? ` in ${this.props.sectionName}` : ''}
            </h2>
            <p className="text-sm text-[#4B6359] leading-relaxed">
              Your Explorer Field Passport stamps are safe. Try reloading this view or head back to
              the home trail.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 px-5 h-11 rounded-2xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Try again</span>
            </button>
            <a
              href="/"
              className="inline-flex items-center gap-2 px-5 h-11 rounded-2xl bg-[#FAF6EA] border border-[#DFD7BF] text-[#172B24] text-sm font-semibold hover:bg-[#F1EAD4] transition-colors"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Back to Home</span>
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
