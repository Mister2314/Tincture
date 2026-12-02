import { useEffect, useReducer, useRef, useState } from 'react';
import { Button } from '../../ui/primitives';
import { loadPlayer, type Player } from './player';
import { queueReducer, searchYouTube, videoIdFromLink, type Track } from './youtube';

function Video({ track, onEnd }: { track: Track; onEnd(): void }) {
  const host = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState('Loading YouTube…');
  useEffect(() => {
    let cancelled = false;
    let player: Player | undefined;
    const node = document.createElement('div');
    host.current?.append(node);
    void loadPlayer().then((api) => {
      if (cancelled) return;
      player = new api.Player(node, {
        videoId: track.id, width: '100%', height: '270',
        playerVars: { playsinline: 1, origin: window.location.origin },
        events: {
          onReady: ({ target }) => { if (!cancelled) { target.getIframe().title = `YouTube: ${track.title}`; setMessage(''); target.playVideo(); } },
          onStateChange: ({ data }) => { if (!cancelled && data === 0) onEnd(); },
          onError: ({ data }) => { if (!cancelled) setMessage(`This video cannot play here (YouTube ${data}). Try another result or open it on YouTube.`); },
          onAutoplayBlocked: () => { if (!cancelled) setMessage('Press Play in the YouTube player to start listening.'); },
        },
      });
    }).catch(() => { if (!cancelled) setMessage('YouTube could not load. Close and reopen music to retry.'); });
    return () => { cancelled = true; player?.destroy(); node.remove(); };
  }, [track, onEnd]);
  return <><div className="music__video" ref={host} />{message && <p role="status">{message}</p>}<a href={`https://www.youtube.com/watch?v=${track.id}`} target="_blank" rel="noreferrer">Open on YouTube ↗</a></>;
}

export function MusicPanel() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Track[]>([]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [queue, dispatch] = useReducer(queueReducer, { current: null, upcoming: [] });
  const request = useRef<AbortController | null>(null);
  const [advance] = useState(() => () => dispatch({ type: 'next' }));
  useEffect(() => () => request.current?.abort(), []);
  async function submit() {
    const input = query.trim();
    if (!input) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setStatus('');
    const id = videoIdFromLink(input);
    if (id) { dispatch({ type: 'add', track: { id, title: 'YouTube song', channel: '' } }); setQuery(''); setBusy(false); return; }
    if (/^(https?:|www\.)/i.test(input)) { setStatus('Paste a YouTube video link, not a playlist or another website.'); setBusy(false); return; }
    setBusy(true);
    setResults([]);
    try {
      const tracks = await searchYouTube(input, controller.signal);
      if (!controller.signal.aborted) { setResults(tracks); setStatus(tracks.length ? `${tracks.length} YouTube results` : 'No results. Try the artist and song title.'); }
    } catch (error) {
      if (!controller.signal.aborted) setStatus(error instanceof Error ? error.message : 'Search failed. Check your connection.');
    } finally { if (!controller.signal.aborted) setBusy(false); }
  }
  function close() { request.current?.abort(); dispatch({ type: 'clear' }); setOpen(false); setResults([]); setStatus(''); setBusy(false); }
  return <section className="music card" aria-label="Music">
    <div className="music__heading"><div><h2>Music for your moment</h2><p className="subtle">A little company, powered by YouTube.</p></div><Button onClick={() => open ? close() : setOpen(true)} aria-expanded={open} aria-controls="music-content">{open ? 'Close music' : 'Open music'}</Button></div>
    {open && <div id="music-content" className="music__content">
      <p className="subtle">Search or paste a song link. Playing connects to YouTube; ads and availability are controlled by YouTube. Closing music stops playback.</p>
      <form className="music__form" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
        <label htmlFor="music-query">Song, artist or YouTube link</label>
        <div className="music__search"><input id="music-query" value={query} maxLength={500} onChange={(event) => setQuery(event.target.value)} placeholder="What would you like to hear?" /><Button type="submit" disabled={busy || !query.trim()}>{busy ? 'Searching…' : 'Search / add'}</Button></div>
      </form>
      <p role="status" aria-live="polite">{status}</p>
      {queue.current && <div className="music__playing"><h3>{queue.current.title}</h3><Video key={queue.current.id} track={queue.current} onEnd={advance} /><Button onClick={advance}>Next / stop</Button></div>}
      {queue.upcoming.length > 0 && <div><h3>Up next · {queue.upcoming.length}</h3><ol className="music__list">{queue.upcoming.map((track, index) => <li key={`${track.id}-${index}`}><span>{track.title}</span><Button onClick={() => dispatch({ type: 'remove', index })} aria-label={`Remove ${track.title}`}>Remove</Button></li>)}</ol></div>}
      {results.length > 0 && <ul className="music__list" aria-label="YouTube results">{results.map((track) => <li key={track.id}><div><strong>{track.title}</strong><p className="subtle">{track.channel}</p></div><div className="music__actions"><Button onClick={() => dispatch({ type: 'play', track })} aria-label={`Play ${track.title}`}>Play</Button><Button disabled={queue.upcoming.length >= 50} onClick={() => dispatch({ type: 'add', track })} aria-label={`Queue ${track.title}`}>+ Queue</Button></div></li>)}</ul>}
      <p className="subtle"><a href="https://www.youtube.com/t/terms" target="_blank" rel="noreferrer">YouTube Terms</a> · <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google Privacy</a></p>
    </div>}
  </section>;
}
