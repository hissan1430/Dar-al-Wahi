import { Component, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

const BaseComponent = Component as new (props: Props) => {
  props: Props;
  state: State;
  setState: (state: Partial<State>) => void;
};

export class CreatorStudioErrorBoundary extends BaseComponent {
  state: State = { hasError: false, errorMessage: '' };

  constructor(props: Props) {
    super(props);
  }

  static getDerivedStateFromError(error: Error): State {
    let readable = error.message || 'An unexpected error occurred in Creator Studio.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        readable = `${parsed.error} (${parsed.operationType || 'operation'} on ${parsed.path || 'database'})`;
      }
    } catch {
      // Keep raw message
    }
    return { hasError: true, errorMessage: readable };
  }

  componentDidCatch(error: Error, info: unknown) {
    console.error('CreatorStudioErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F4] text-[#222222] flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white border border-[#E5E0D7] p-8 space-y-5">
            <div className="flex items-center gap-2.5 text-[#8E7B55]">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em]">
                Studio Workspace Error
              </span>
            </div>
            <h1 className="font-heading text-2xl font-normal text-[#1A1816]">
              Unable to sync Creator Studio
            </h1>
            <p className="text-sm text-[#5C554C] leading-relaxed break-words">
              {this.state.errorMessage}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, errorMessage: '' })}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#1A1816] text-white text-xs font-sans font-semibold uppercase tracking-[0.1em] hover:bg-[#2F2C28] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
              <Link
                to="/"
                className="px-4 py-2 border border-[#DCD6CA] text-xs font-sans font-semibold uppercase tracking-[0.1em] text-[#4A453E] hover:border-[#1A1816] hover:text-[#1A1816] transition-colors"
              >
                Return to Archive
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
