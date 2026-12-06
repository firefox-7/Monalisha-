import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-16 max-w-md rounded-xl border border-[rgba(26,38,57,0.16)] bg-[#FFFDF9] p-6 text-center text-[#1A2639] shadow-sm">
          <h1 className="font-display text-xl font-medium">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm text-[#4E5B6E]">
            Please refresh the page to reload Monalisha&apos;s portfolio.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-md bg-[#C85A32] px-4 py-2 text-sm font-medium text-[#FFFDF9] hover:bg-[#A94622]"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
