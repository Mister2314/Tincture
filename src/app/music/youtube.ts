export type Track = { id: string; title: string; channel: string };
export type Queue = { current: Track | null; upcoming: Track[] };
type Action = { type: 'add' | 'play'; track: Track } | { type: 'next' | 'clear' } | { type: 'remove'; index: number };
const ID = /^[A-Za-z0-9_-]{11}$/;

export function videoIdFromLink(input: string): string | null {
  try {
    const url = new URL(input.trim());
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return null;
    let id: string | null = null;
    if (url.hostname === 'youtu.be') id = url.pathname.slice(1);
    else if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'].includes(url.hostname)) {
      id = url.pathname === '/watch' ? url.searchParams.get('v') : /^\/(?:embed|shorts|live)\/([^/]+)$/.exec(url.pathname)?.[1] ?? null;
    }
    return id && ID.test(id) ? id : null;
  } catch { return null; }
}

export function queueReducer(state: Queue, action: Action): Queue {
  switch (action.type) {
    case 'clear': return { current: null, upcoming: [] };
    case 'next': return { current: state.upcoming[0] ? { ...state.upcoming[0] } : null, upcoming: state.upcoming.slice(1) };
    case 'play': return { ...state, current: { ...action.track } };
    case 'remove': return { ...state, upcoming: state.upcoming.filter((_, i) => i !== action.index) };
    case 'add': return !state.current ? { ...state, current: action.track } : { ...state, upcoming: [...state.upcoming, action.track].slice(0, 50) };
  }
}

const record = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
// Decode API text without parsing HTML or inserting markup into the document.
function plainText(text: string): string {
  const named: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' };
  return text.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt);/gi, (entity, code: string) => {
    if (!code.startsWith('#')) return named[code.toLowerCase()] ?? entity;
    const value = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1));
    return value > 0 && value <= 0x10ffff ? String.fromCodePoint(value) : entity;
  });
}
export async function searchYouTube(query: string, signal: AbortSignal): Promise<Track[]> {
  const key = import.meta.env.VITE_YOUTUBE_API_KEY;
  if (!key) throw new Error('Search is not configured yet. You can still paste a YouTube song link.');
  const params = new URLSearchParams({ key, part: 'snippet', type: 'video', videoEmbeddable: 'true', videoSyndicated: 'true', maxResults: '8', q: query.slice(0, 200) });
  const response = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`, { signal, credentials: 'omit', referrerPolicy: 'strict-origin-when-cross-origin' });
  const body: unknown = await response.json();
  if (!response.ok) {
    const quota = record(body) && record(body.error) && Array.isArray(body.error.errors) && body.error.errors.some((e: unknown) => record(e) && ['quotaExceeded', 'dailyLimitExceeded'].includes(String(e.reason)));
    throw new Error(quota ? 'YouTube search quota is used up for today. Paste a song link instead.' : 'YouTube search is unavailable. Check the API key, enabled API and website restrictions; song links still work.');
  }
  if (!record(body) || !Array.isArray(body.items)) throw new Error('YouTube returned an unexpected response. Try again.');
  return body.items.flatMap((item: unknown): Track[] => {
    if (!record(item) || !record(item.id) || !record(item.snippet)) return [];
    const { videoId } = item.id;
    const { title, channelTitle } = item.snippet;
    return typeof videoId === 'string' && ID.test(videoId) && typeof title === 'string' ? [{ id: videoId, title: plainText(title.slice(0, 300)), channel: typeof channelTitle === 'string' ? plainText(channelTitle.slice(0, 200)) : '' }] : [];
  });
}
