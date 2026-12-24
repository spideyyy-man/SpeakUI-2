import React from 'react';
import { TriangleAlert } from 'lucide-react';

export class ThumbnailErrorBoundary extends React.Component<
  { fallbackLabel: string; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallbackLabel: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-[var(--text-secondary)]">
          <TriangleAlert className="w-4 h-4" />
          <span className="font-mono text-[10px] uppercase tracking-wider">
            {this.props.fallbackLabel}
          </span>
        </div>
      );
    }
    return this.props.children;
  }
}
