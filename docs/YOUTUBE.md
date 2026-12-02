# YouTube music

Music is opt-in, separate from theme data. Search uses YouTube Data API v3;
playback uses the visible official IFrame player. No audio extraction or proxy.
The panel stays mounted across views. Closing it destroys playback and clears its
session-only queue. Nothing automatically plays after a reload.

Set `VITE_YOUTUBE_API_KEY` in `.env.local` for local use and in the Vercel project's
environment variables for production, then rebuild. Vite includes this browser key
in the client bundle: it is not a server secret. Restrict it to YouTube Data API v3
and the exact local/production website referrers. Never commit `.env.local`.

Without a key, song links still work. Search is submitted explicitly, has eight
results per request, and reports quota/configuration/network failures without
affecting the timer. Ads, embed availability and autoplay are controlled by YouTube.
The visible player is at least 200px tall; it is never hidden to continue audio.

Verification: `node scripts/music-check.cjs` tests the UI with controlled provider
responses. `node scripts/music-check.cjs --live` exercises real search and reports
player state; provider rejection is printed rather than treated as successful playback.
Set `MUSIC_TEST_LINK` to test a particular video without using search quota. During
initial verification, real search returned eight results; several music videos returned
YouTube error 150, while the official API demo video played (currentTime > 0,
paused false, readyState 4). Embed filtering does not guarantee a video will play
in every region or browser. Keep the external YouTube link as the fallback.

Sources: https://developers.google.com/youtube/iframe_api_reference
and https://developers.google.com/youtube/data/reference/rest/v3/search/list
