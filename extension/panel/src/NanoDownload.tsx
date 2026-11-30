// Asks before downloading Chrome's built-in model, then shows its progress.
// Used above the question box (when someone asks with the built-in model before
// it's downloaded) and in Settings.

export type NanoDownloadState = {
  phase: 'ask' | 'downloading' | 'failed';
  /** 0..1 once Chrome reports progress; null until then (indeterminate bar). */
  progress: number | null;
  error?: string;
};

type Props = {
  state: NanoDownloadState;
  /** Shown in the question box flow: the question waits and is sent when the download finishes. */
  waitingQuestion?: boolean;
  onDownload: () => void;
  onCancel?: () => void;
};

export function NanoDownload({ state, waitingQuestion, onDownload, onCancel }: Props) {
  if (state.phase === 'downloading') {
    const pct = state.progress === null ? null : Math.round(state.progress * 100);
    return (
      <div className="nano-dl" role="status" aria-live="polite">
        <b>Downloading the built-in model{pct === null ? '…' : ` · ${pct}%`}</b>
        <div
          className={`nano-bar${pct === null ? ' indeterminate' : ''}`}
          role="progressbar"
          aria-label="Built-in model download"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct ?? undefined}
        >
          <i style={pct === null ? undefined : { width: `${pct}%` }} />
        </div>
        <p>
          {waitingQuestion ? 'Your question is sent as soon as it finishes. ' : ''}
          You can keep using the page; Chrome keeps downloading in the background.
        </p>
      </div>
    );
  }

  return (
    <div className="nano-dl">
      <b>{state.phase === 'failed' ? "The download didn't finish" : 'Download the free built-in model?'}</b>
      <p>
        {state.phase === 'failed'
          ? `${state.error ?? 'Something went wrong.'} You can try again.`
          : 'Chrome downloads it once (about 4 GB) from Google. After that it answers for free, on this computer, and your chat never leaves it.'}
      </p>
      <div className="row">
        <button className="btn primary" onClick={onDownload}>
          {state.phase === 'failed' ? 'Try again' : 'Download'}
        </button>
        {onCancel && (
          <button className="btn" onClick={onCancel}>
            Not now
          </button>
        )}
      </div>
    </div>
  );
}
