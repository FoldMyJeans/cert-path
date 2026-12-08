import { Component, type ReactNode } from 'react';
import { KEY, exportSave, load } from '../engine/store';

/** If anything throws while drawing, the player gets a way out instead of a blank page, and keeps their save. */
export class Rescue extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    const download = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([exportSave(load())], { type: 'application/json' }));
      a.download = 'tycho-ml-save.json';
      a.click();
    };
    const restart = () => {
      // The copy aside may not fit; the old save must still go, or the same crash comes back.
      try { localStorage.setItem(`${KEY}.unreadable`, localStorage.getItem(KEY) ?? ''); } catch { /* storage full or blocked */ }
      try { localStorage.removeItem(KEY); } catch { /* storage blocked */ }
      location.hash = '';
      location.reload();
    };
    return (
      <main className="wrap stack" style={{ gap: 16, paddingBlock: 48, maxWidth: 560 }}>
        <h1 className="h2">Something broke on this page.</h1>
        <p className="lead">Your progress is still saved in this browser. Try going back to the path first.</p>
        <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={() => { location.hash = '#path'; location.reload(); }}>Back to the path</button>
          <button type="button" className="btn btn-quiet" onClick={download}>Download your save</button>
          <button type="button" className="btn btn-quiet" onClick={restart}>Start over</button>
        </div>
        <p className="small">Start over keeps a copy of the old save aside in this browser.</p>
      </main>
    );
  }
}
