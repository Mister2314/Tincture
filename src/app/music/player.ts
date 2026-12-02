// Minimal surface from the official YouTube IFrame API. No theme data reaches this API.
export type Player = { destroy(): void; playVideo(): void; getIframe(): HTMLIFrameElement };
type Options = { videoId: string; width: string; height: string; playerVars: Record<string, string | number>; events: { onReady(event: { target: Player }): void; onStateChange(event: { data: number }): void; onError(event: { data: number }): void; onAutoplayBlocked(): void } };
type API = { Player: new (element: HTMLElement, options: Options) => Player };
declare global { interface Window { YT?: API; onYouTubeIframeAPIReady?: () => void } }
let pending: Promise<API> | null = null;
export function loadPlayer(): Promise<API> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (pending) return pending;
  pending = new Promise<API>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => { clearTimeout(timeout); script.remove(); pending = null; reject(new Error('YouTube could not load. Check your connection or content blocker and try again.')); };
    const timeout = window.setTimeout(fail, 15000);
    window.onYouTubeIframeAPIReady = () => {
      if (window.YT?.Player) { clearTimeout(timeout); resolve(window.YT); }
    };
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = fail;
    document.head.append(script);
  });
  return pending;
}
