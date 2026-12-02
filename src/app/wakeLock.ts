/**
 * Screen Wake Lock.
 *
 * A focus session is the one case where a phone falling asleep is actively wrong: the
 * screen is the timer. The Screen Wake Lock API holds a `screen` lock while a session is
 * running, and the browser releases it automatically when the tab is hidden — so the
 * honest implementation is request-while-running, reacquire-on-return, and release the
 * moment the session stops.
 *
 * Supported on Chromium and Safari 16.4+; Firefox ignores it, which the type guard below
 * turns into a plain no-op. As with every nicety here, a failure returns silently.
 *
 * Source: MDN, Screen Wake Lock API — developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API
 * and the Chrome team's guide — developer.chrome.com/docs/capabilities/web-apis/wake-lock
 */

type WakeLockSentinelLike = {
  released: boolean;
  release: () => Promise<void>;
  addEventListener: (type: 'release', listener: () => void) => void;
};

type NavigatorWithWakeLock = Navigator & {
  wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
};

let generation = 0;
let sentinel: WakeLockSentinelLike | null = null;
let reacquire: (() => void) | null = null;

async function request(): Promise<void> {
  const requestedGeneration = generation;
  const nav = navigator as NavigatorWithWakeLock;
  if (!nav.wakeLock) return;
  try {
    const next = await nav.wakeLock.request('screen');
    if (requestedGeneration !== generation) {
      await next.release();
      return;
    }
    // The browser releases the lock on tab hide; remember how to get it back.
    next.addEventListener('release', () => {
      if (sentinel === next) sentinel = null;
    });
    sentinel = next;
  } catch {
    /* denied, low battery, unsupported — the timer works without it */
  }
}

async function release(): Promise<void> {
  const current = sentinel;
  sentinel = null;
  reacquire = null;
  if (current && !current.released) {
    try {
      await current.release();
    } catch {
      /* already gone */
    }
  }
}

/**
 * Hold a wake lock while `active`, reacquiring when the tab becomes visible again.
 * Call with `active: false` to let go.
 */
export function setWakeLock(active: boolean): void {
  generation += 1;
  if (active) {
    const reacquireNow = () => void request();
    reacquire = reacquireNow;
    void request();
    document.addEventListener('visibilitychange', onVisibility);
  } else {
    document.removeEventListener('visibilitychange', onVisibility);
    void release();
  }
}

function onVisibility(): void {
  if (document.visibilityState === 'visible' && !sentinel) reacquire?.();
}
