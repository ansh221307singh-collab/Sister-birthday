import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    // Error captured cleanly by boundary fallback UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#0e0714] px-6 text-center text-[#faf4f7]">
          <h1 className="font-display text-4xl font-medium">Aakansha Yadav</h1>
          <p className="mt-3 max-w-md text-sm text-[#e8d5e1]/75">
            Something interrupted the page display. Tap below to reload the birthday celebration.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-full bg-[#e89bb8] px-6 py-2.5 text-sm font-semibold text-[#140a1d] transition hover:bg-[#f2b5cb] cursor-pointer"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
