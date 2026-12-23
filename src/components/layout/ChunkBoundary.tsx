import { Component, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

/** Part of the app did not arrive: offline, or a new version replaced the files this tab knows. Reloading fixes both. */
export function ReloadNotice({ what = 'This page' }: { what?: string }) {
  return (
    <div role="alert" className="max-w-3xl mx-auto px-4 sm:px-8 py-20 space-y-6">
      <h1 className="font-display font-bold text-4xl sm:text-5xl leading-[0.95]">{what} didn’t finish loading.</h1>
      <p className="text-lg max-w-[52ch]">
        You may be offline, or SpeakUI was just updated. Reload to get it again; everything you have saved is safe.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex items-center gap-2 px-6 min-h-[52px] bg-[var(--ink-primary)] text-[var(--bg-canvas)] font-semibold"
      >
        <RotateCcw className="w-4 h-4" />
        Reload
      </button>
    </div>
  );
}

/** Shows the reload notice in place of children that failed, and gives them another chance when `resetKey` changes. */
export class ChunkBoundary extends Component<{ resetKey: string; what?: string; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidUpdate(previous: { resetKey: string }) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  override render() {
    return this.state.failed ? <ReloadNotice what={this.props.what} /> : this.props.children;
  }
}
