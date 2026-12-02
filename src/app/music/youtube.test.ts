import { describe, expect, it } from 'vitest';
import { videoIdFromLink, queueReducer } from './youtube';

describe('YouTube input', () => {
  it('accepts watch, music, short and embed links', () => {
    for (const url of ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=x', 'https://music.youtube.com/watch?v=dQw4w9WgXcQ', 'https://youtu.be/dQw4w9WgXcQ', 'https://www.youtube.com/embed/dQw4w9WgXcQ']) {
      expect(videoIdFromLink(url)).toBe('dQw4w9WgXcQ');
    }
  });
  it('rejects lookalike origins, scripts and malformed IDs', () => {
    for (const url of ['https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ', 'javascript:alert(1)', 'https://youtube.com/watch?v=bad', 'https://evil.test/dQw4w9WgXcQ']) expect(videoIdFromLink(url)).toBeNull();
  });
});

describe('music queue', () => {
  const first = { id: 'dQw4w9WgXcQ', title: 'First', channel: '' };
  const second = { id: 'abcdefghijk', title: 'Second', channel: '' };
  it('starts an empty queue and advances without looping the last song', () => {
    let state = queueReducer({ current: null, upcoming: [] }, { type: 'add', track: first });
    state = queueReducer(state, { type: 'add', track: second });
    expect(state.current).toEqual(first);
    state = queueReducer(state, { type: 'next' });
    expect(state.current).toEqual(second);
    expect(queueReducer(state, { type: 'next' }).current).toBeNull();
  });
  it('close clears the player and queue', () => {
    expect(queueReducer({ current: first, upcoming: [second] }, { type: 'clear' })).toEqual({ current: null, upcoming: [] });
  });
});
