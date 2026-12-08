"""NexMeet - LiveKit service layer for the NexGen LMS.

Everything the Flask app needs to talk to a self-hosted LiveKit server:

* mint short-lived join tokens (HS256 JWT, no SDK needed)
* create / delete rooms, mute, remove, change permissions (Twirp JSON API)
* start / stop / list recordings (LiveKit Egress)
* verify webhook signatures

Only PyJWT (already in requirements.txt) and the standard library are used.
Configuration is read lazily from environment variables so .env load order
never matters.
"""
import base64
import hashlib
import hmac
import json
import os
import time
import urllib.error
import urllib.request

import jwt

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Sources a student may publish. Hosts may publish everything.
HOST_SOURCES = ["camera", "microphone", "screen_share", "screen_share_audio"]
STUDENT_SOURCES = ["camera", "microphone"]


class LiveKitError(Exception):
    def __init__(self, message, status=0):
        super().__init__(message)
        self.status = status


# --------------------------------------------------------------------------
# configuration
# --------------------------------------------------------------------------
def _env(name, default=""):
    return (os.getenv(name, default) or "").strip()


def ws_url():
    """URL browsers connect to (ws://host:7880 or wss://meet.example.com)."""
    return _env("LIVEKIT_URL")


def api_url():
    """HTTP URL this Flask server uses for admin calls."""
    explicit = _env("LIVEKIT_API_URL")
    if explicit:
        return explicit.rstrip("/")
    url = ws_url()
    if url.startswith("wss://"):
        return "https://" + url[6:].rstrip("/")
    if url.startswith("ws://"):
        return "http://" + url[5:].rstrip("/")
    return url.rstrip("/")


def api_key():
    return _env("LIVEKIT_API_KEY")


def api_secret():
    return _env("LIVEKIT_API_SECRET")


def is_configured():
    values = (ws_url(), api_key(), api_secret())
    if not all(values):
        return False
    return not any("your_" in v.lower() or "change-this" in v.lower() for v in values)


def recordings_dir():
    path = _env("NEXMEET_RECORDINGS_DIR") or os.path.join(BASE_DIR, "recordings")
    os.makedirs(path, exist_ok=True)
    return path


def egress_out_dir():
    """Directory path *inside the egress container* that maps to recordings_dir()."""
    return (_env("NEXMEET_EGRESS_OUT") or "/out").rstrip("/")


def max_participants():
    try:
        return max(0, int(_env("NEXMEET_MAX_PARTICIPANTS", "0")))
    except ValueError:
        return 0


def student_screen_share_allowed():
    return _env("NEXMEET_STUDENT_SCREENSHARE", "false").lower() in {"1", "true", "yes", "on"}


# --------------------------------------------------------------------------
# tokens
# --------------------------------------------------------------------------
def make_join_token(identity, name, room, *, host=False, can_publish=True,
                    metadata="", attributes=None, ttl=4 * 3600):
    """Browser token. Deliberately NOT roomAdmin: every privileged action goes
    through Flask so it can be authorised and audited."""
    now = int(time.time())
    sources = list(HOST_SOURCES)
    if not host and not student_screen_share_allowed():
        sources = list(STUDENT_SOURCES)
    payload = {
        "iss": api_key(), "sub": str(identity), "name": name or "Guest",
        "iat": now, "nbf": now - 5, "exp": now + int(ttl),
        "metadata": metadata or "",
        "attributes": {str(k): str(v) for k, v in (attributes or {}).items()},
        "video": {
            "room": room, "roomJoin": True,
            "canSubscribe": True, "canPublish": bool(can_publish),
            "canPublishData": True, "canUpdateOwnMetadata": True,
            "canPublishSources": sources,
        },
    }
    return jwt.encode(payload, api_secret(), algorithm="HS256")


def _server_token(room=None):
    now = int(time.time())
    video = {"roomCreate": True, "roomList": True, "roomAdmin": True, "roomRecord": True}
    if room:
        video["room"] = room
    return jwt.encode({"iss": api_key(), "nbf": now - 5, "exp": now + 600, "video": video},
                      api_secret(), algorithm="HS256")


# --------------------------------------------------------------------------
# Twirp JSON RPC
# --------------------------------------------------------------------------
def _rpc(service, method, payload, room=None, timeout=10):
    if not is_configured():
        raise LiveKitError("LiveKit is not configured (set LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET).")
    url = "%s/twirp/livekit.%s/%s" % (api_url(), service, method)
    req = urllib.request.Request(
        url, data=json.dumps(payload).encode("utf-8"), method="POST",
        headers={"Content-Type": "application/json", "Authorization": "Bearer " + _server_token(room)})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as exc:
        detail = ""
        try:
            detail = json.loads(exc.read() or b"{}").get("msg", "")
        except Exception:
            pass
        raise LiveKitError(detail or ("LiveKit returned HTTP %s" % exc.code), exc.code)
    except (urllib.error.URLError, OSError, ValueError) as exc:
        raise LiveKitError("Cannot reach the LiveKit server at %s (%s)" % (api_url(), exc))


def pick(data, *names, default=None):
    """Read a protobuf-JSON field whether it is snake_case or camelCase."""
    if not isinstance(data, dict):
        return default
    for name in names:
        if name in data:
            return data[name]
    return default


# --------------------------------------------------------------------------
# rooms and participants
# --------------------------------------------------------------------------
def create_room(name, metadata="", empty_timeout=900):
    body = {"name": name, "empty_timeout": int(empty_timeout), "metadata": metadata or ""}
    cap = max_participants()
    if cap:
        body["max_participants"] = cap
    return _rpc("RoomService", "CreateRoom", body, room=name)


def set_room_metadata(room, metadata):
    return _rpc("RoomService", "UpdateRoomMetadata", {"room": room, "metadata": metadata}, room=room)


def delete_room(room):
    return _rpc("RoomService", "DeleteRoom", {"room": room}, room=room)


def list_participants(room):
    return pick(_rpc("RoomService", "ListParticipants", {"room": room}, room=room), "participants", default=[]) or []


def remove_participant(room, identity):
    return _rpc("RoomService", "RemoveParticipant", {"room": room, "identity": identity}, room=room)


def mute_audio_of(room, participant):
    """Mute every unmuted microphone track of a participant dict from list_participants()."""
    muted = 0
    for track in pick(participant, "tracks", default=[]) or []:
        source = str(pick(track, "source", default="")).upper()
        kind = str(pick(track, "type", default="")).upper()
        if (source == "MICROPHONE" or kind in {"AUDIO", "0"}) and not pick(track, "muted", default=False):
            _rpc("RoomService", "MutePublishedTrack",
                 {"room": room, "identity": pick(participant, "identity"),
                  "track_sid": pick(track, "sid"), "muted": True}, room=room)
            muted += 1
    return muted


def set_publish_permission(room, identity, allow, *, host=False, clear_hand=False):
    sources = ["CAMERA", "MICROPHONE"] + (["SCREEN_SHARE", "SCREEN_SHARE_AUDIO"] if host or student_screen_share_allowed() else [])
    body = {"room": room, "identity": identity,
            "permission": {"can_subscribe": True, "can_publish": bool(allow), "can_publish_data": True,
                           "can_publish_sources": sources, "can_update_metadata": True}}
    if clear_hand:
        body["attributes"] = {"hand": ""}
    return _rpc("RoomService", "UpdateParticipant", body, room=room)


# --------------------------------------------------------------------------
# recording (LiveKit Egress)
# --------------------------------------------------------------------------
def start_recording(room, layout="grid", audio_only=False):
    """Record the whole room as one MP4 into the shared recordings volume."""
    body = {
        "room_name": room, "layout": layout, "audio_only": bool(audio_only),
        "file_outputs": [{
            "file_type": "MP4",
            "filepath": "%s/%s-{time}.mp4" % (egress_out_dir(), room),
            "disable_manifest": True,
        }],
    }
    info = _rpc("Egress", "StartRoomCompositeEgress", body, room=room, timeout=30)
    return pick(info, "egress_id", "egressId"), info


def stop_recording(egress_id):
    return _rpc("Egress", "StopEgress", {"egress_id": egress_id}, timeout=30)


def list_egress(room=None, active=False):
    body = {"active": bool(active)}
    if room:
        body["room_name"] = room
    return pick(_rpc("Egress", "ListEgress", body, room=room), "items", default=[]) or []


def egress_status(info):
    # protobuf-JSON omits zero values, so a missing status means EGRESS_STARTING
    return str(pick(info, "status", default="EGRESS_STARTING")).upper()


def egress_is_active(info):
    return egress_status(info) in {"EGRESS_STARTING", "EGRESS_ACTIVE", "EGRESS_ENDING", "0", "1", "2"}


def egress_is_failed(info):
    return egress_status(info) in {"EGRESS_FAILED", "EGRESS_ABORTED", "EGRESS_LIMIT_REACHED", "4", "5", "6"}


def egress_file(info):
    """Absolute path (inside egress) of the finished file, or ''."""
    results = pick(info, "file_results", "fileResults", default=[]) or []
    if results:
        return pick(results[0], "filename", "location", default="") or ""
    legacy = pick(info, "file", default={}) or {}
    return pick(legacy, "filename", "location", default="") or ""


def local_recording_path(stored_name):
    """Map a stored file name to an absolute path inside recordings_dir(); '' if unsafe/missing."""
    safe = os.path.basename(str(stored_name or ""))
    if not safe:
        return ""
    path = os.path.join(recordings_dir(), safe)
    return path if os.path.isfile(path) else ""


# --------------------------------------------------------------------------
# webhooks
# --------------------------------------------------------------------------
def verify_webhook(body_bytes, auth_header):
    """Return the decoded webhook dict if the signature is valid, else None."""
    token = (auth_header or "").strip()
    if token.lower().startswith("bearer "):
        token = token[7:].strip()
    if not token or not is_configured():
        return None
    try:
        claims = jwt.decode(token, api_secret(), algorithms=["HS256"], options={"verify_aud": False})
    except jwt.PyJWTError:
        return None
    if claims.get("iss") != api_key():
        return None
    digest = hashlib.sha256(body_bytes).digest()
    expected = {base64.b64encode(digest).decode(), digest.hex()}
    if not any(hmac.compare_digest(str(claims.get("sha256", "")), e) for e in expected):
        return None
    try:
        return json.loads(body_bytes or b"{}")
    except ValueError:
        return None
