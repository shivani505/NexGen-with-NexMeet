# NexMeet - self-hosted live classroom for NexGen

NexMeet replaces Jitsi in your live classes. It is built on **LiveKit** (open source, Apache-2.0), so there is
**no per-minute, per-participant or per-embed licence fee**. You pay only for your own server and bandwidth.
Live classes always use NexMeet now. (Set `LIVE_PROVIDER=jitsi` in `.env` only if you ever want the old Jitsi classroom back.)

## What you get

| Area | Features |
|---|---|
| Joining | Camera/mic preview, device pickers, name locked to the LMS account, guest invite links |
| Class control | Lecture mode (host speaks; students raise a hand, host allows them to speak), mute one / mute everyone, remove, pin, host-only screen share |
| Layout | Adaptive grid with paging, speaker view, screen-share spotlight, active-speaker highlight |
| Collaboration | Chat, reactions, raise hand with host notification, people list with search |
| Recording | **Works without Docker.** The host's browser records the class (video grid + everyone's audio) and uploads it to your server. Automatic when the host joins (per-session setting) or manual; "Recording" indicator for everyone; playback page in the LMS; multi-part recordings |
| Full screen | The class opens full screen when you join; button or `F` key to toggle |
| Scale | Simulcast + dynacast + adaptive streaming (each viewer gets the quality they can handle), only visible tiles are rendered, data-saver (audio-only) mode, per-room participant cap |
| LMS integration | Same 75% attendance tracking, same "End Class" flow, per-session permissions (admin / assigned trainer / enrolled students) |
| Embedding | Signed guest link + `<iframe>` snippet + `nexmeet-embed.js` with `joined` / `left` events |
| Security | Join tokens are room-scoped and short-lived; clients are never room admins (every privileged action goes through Flask); invite links are signed and expire; webhooks are signature-verified; chat sender names come from the server-signed token |

## Quick start (local, Windows)

1. Download `livekit-server` for Windows from <https://github.com/livekit/livekit/releases> and run, from the `livekit` folder:
   `livekit-server --config livekit-dev.yaml`
   (Delete the `redis:` lines in `livekit-dev.yaml` if you do not need recording yet.)
2. Add to `.env` (already in `.env.example`):
   ```
   LIVEKIT_URL=ws://localhost:7880
   LIVEKIT_API_KEY=devkey
   LIVEKIT_API_SECRET=secret
   ```
3. `run.bat`, open <http://localhost:5000>, schedule a session, and join as trainer and as student in two browsers.
   Use `http://localhost:5000` (not a LAN IP): browsers only allow camera/mic on `localhost` or HTTPS.
4. **Recording needs nothing extra.** The host's browser records and uploads to the `recordings` folder.

## Recording: how it works and its rules

* The **host's browser** records what the host sees (up to 12 people on screen, or the shared screen big with others small) plus everyone's audio, as a WebM file, and uploads it every 5 seconds.
* The host must **keep the class tab open** until the class ends. Closing the tab stops the recording (what was uploaded so far is kept and becomes playable about 90 seconds later).
* Use **Chrome or Edge** on the host computer. Install `ffmpeg` on the server (optional) so recordings get a proper seek bar.
* If two hosts are in the class, only the first records automatically. Use the record button to start another.
* Want server-side recording instead (works even if the host closes the tab)? Set `NEXMEET_RECORD_MODE=egress` and run the Docker recorder from `livekit/` (see the production steps below).

## Production (Linux VPS)

1. Point two DNS names at the server, e.g. `lms.example.com` (Flask) and `meet.example.com` (LiveKit).
2. In `livekit/` edit `livekit.yaml` and `egress.yaml`: a new key and a long random secret (same in both), and your webhook URL
   `https://lms.example.com/api/livekit/webhook`.
3. `mkdir -p recordings && chmod 777 recordings && cd livekit && docker compose up -d`
4. Browsers on an HTTPS site must use `wss://`. Put a TLS reverse proxy in front of port 7880, for example Caddy:
   ```
   meet.example.com {
       reverse_proxy localhost:7880
   }
   ```
5. In the LMS `.env`: `LIVEKIT_URL=wss://meet.example.com`, plus the same key and secret.
6. Open UDP `50000-51000` and TCP `7881` in the firewall.
7. **TURN** (important for college and office networks that block UDP): enable the `turn:` block in `livekit.yaml`
   with a certificate for a TURN domain, and open the TURN ports.
8. Run Flask with gunicorn as before. Recordings are read from `NEXMEET_RECORDINGS_DIR`; if you run several web
   servers, make that a shared volume.

## Using it

* **Schedule a session:** new options *Record this class* (automatic or manual) and *Who can speak* (everyone, or host only).
* **Host:** join from Sessions. Recording starts automatically (or use the record button). In **More** you have
  Mute everyone, Lecture mode, and **Invite guests or embed**. **Leave** can keep the class open or end it for everyone.
* **Students:** join from Sessions as before. Attendance tracking is unchanged.
* **Recordings:** appear on the Recordings page a minute or two after the class ends.

## Embedding the classroom elsewhere

Inside a class choose **More > Invite guests or embed**. You get a guest link and an iframe snippet. To embed from JavaScript:

```html
<div id="class"></div>
<script src="https://YOUR-LMS/static/js/nexmeet-embed.js"></script>
<script>
  const m = NexMeetEmbed.mount('#class', { url: 'https://YOUR-LMS/embed/join/<token>', height: '640px' });
  m.on('joined', e => console.log(e.name, 'joined'));
  m.on('left',   () => console.log('left'));
</script>
```
Guests need no login, are treated as students (no host powers), and the link expires after 24 hours and only works while the class is open.
The iframe needs `allow="camera; microphone; display-capture"`, which the snippet already includes.

## Configuration

| Variable | Default | Meaning |
|---|---|---|
| `LIVEKIT_URL` / `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` | none | Required to turn NexMeet on |
| `LIVEKIT_API_URL` | derived from `LIVEKIT_URL` | Server-side URL if it differs from the browser one |
| `LIVE_PROVIDER` | auto | `jitsi` forces the old classroom |
| `NEXMEET_AUTO_RECORD` | true | Default for sessions that do not choose |
| `NEXMEET_RECORD_MODE` | browser | `browser` = host's browser records (no Docker); `egress` = server recorder |
| `NEXMEET_MAX_RECORDING_MB` | 2048 | Size limit per recording file |
| `NEXMEET_RECORDINGS_DIR` | `./recordings` | Where Egress writes files (the folder mounted at `/out`) |
| `NEXMEET_RECORD_LAYOUT` | grid | `grid` or `speaker` |
| `NEXMEET_MAX_PARTICIPANTS` | 0 | Cap per room, 0 = none |
| `NEXMEET_STUDENT_SCREENSHARE` | false | Let students share screens |

## How it fits together

```
Browser (nexmeet.js + livekit-client)  --wss-->  LiveKit server (SFU)  <--  Egress (recorder, headless Chrome)  --> recordings/*.mp4
        |                                              |  webhooks (signed)                                         ^
        +-- /api/meet/<id>/token, /control, /recording --> Flask LMS (livekit_service.py) <---------------------------+
```
Files added: `livekit_service.py`, `static/js/nexmeet.js`, `static/js/nexmeet-embed.js`, `static/css/nexmeet.css`,
`static/vendor/livekit-client.umd.js`, `templates/meeting_embed.html`, `templates/recording_play.html`, `livekit/`, `tests/`.
Files changed: `app.py` (NexMeet section + hooks), `templates/live_session.html`, `templates/sessions.html`, `.env.example`.

## Honest status: what is and is not verified

**Verified by automated browser tests** (`tests/e2e_nexmeet.py`, 48 checks, real LiveKit server, 3 Chromium browsers with fake camera/mic):
pre-join, host/student/guest joining, video tiles, chat (HTML-escaped), reactions, raise hand, lecture mode, allow-to-speak,
mute-all, remove, invite links (tampered links rejected), speaker/grid layout, LMS attendance badge, signed webhook handling
(bad signature and tampered body rejected), recording playback with HTTP range, end-class-for-everyone, and the Jitsi fallback.

**Also verified (browser recording):** a class with a host and a student was recorded automatically, stopped, and the saved file had video and audio, a real duration, and played in the student's browser.

**Not verified here, so test these on your side:** screen sharing (needs a real display), Safari/iPhone, TURN, large classes, and the optional Docker/Egress recorder (`NEXMEET_RECORD_MODE=egress`).

**Known limits:** the recording is made by the host's browser (see rules above); chat is not saved (people who join late do not see earlier messages); students' cameras stay off after
Lecture mode ends until they turn them on; the guest-token endpoint has no rate limit; breakout rooms, polls, whiteboard,
live captions/transcripts, virtual backgrounds, and S3 storage for recordings are not built yet.

## Why this instead of Zoom / Meet / Jitsi

| | Zoom SDK | Google Meet | Jitsi (JaaS) | NexMeet |
|---|---|---|---|---|
| Embed in your product | Paid SDK, Zoom branding | Very limited | Paid per user | Free, your branding |
| Auto recording | Paid cloud storage | Paid tiers | Heavy, 1 per recorder | Built in, your storage |
| Time limit on free use | 40 min groups | About 60 min | Plan based | None |
| Data ownership | Zoom | Google | 8x8 | You |
| Cost model | Per host/minute | Per seat | Per MAU | Server + bandwidth |
