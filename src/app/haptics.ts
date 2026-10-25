/**
 * Haptic feedback on phase end.
 *
 * `navigator.vibrate` is Android-only and ignored everywhere else, so this is a no-op on
 * iOS and desktop by construction — no feature detection theatre needed beyond the call
 * itself. The pattern mirrors the sound: a distinct pulse for focus ending (a rising
 * double-tap) versus a break ending (a single longer pulse), because feedback that feels
 * identical in both directions teaches nothing.
 *
 * Like the tone, this must never be able to break the timer: every failure returns
 * silently. Vibration can throw on some embedded webviews, and an unsupported browser
 * simply has no method to call.
 */

type Tone = 'focus' | 'break';

/** Focus ended → break begins: two short taps rising. Break ended → back to work: one firm tap. */
const PATTERNS: Record<Tone, number | number[]> = {
  focus: [30, 60, 30],
  break: 80,
};

export function vibratePhaseEnd(ended: Tone): void {
  try {
    navigator.vibrate?.(PATTERNS[ended]);
  } catch {
    /* no vibration, no problem */
  }
}
