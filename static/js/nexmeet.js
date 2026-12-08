/* NexMeet - classroom video client built on livekit-client (Apache-2.0).
 *
 *   const meet = new NexMeet({ parent: el, api: '/api/meet/12', name: 'Asha', host: false });
 *   meet.addEventListener('videoConferenceJoined', () => ...);   // Jitsi-compatible event names
 *   meet.executeCommand('hangup');  meet.dispose();
 *
 * Requires static/vendor/livekit-client.umd.js to be loaded first.
 */
(function (global) {
  'use strict';

  var P = function (d) { return '<path d="' + d + '"/>'; };
  var ICONS = {
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
    micOff: '<line x1="2" x2="22" y1="2" y2="22"/><path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"/><path d="M5 10v2a7 7 0 0 0 12 5"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/><line x1="12" x2="12" y1="19" y2="22"/>',
    cam: '<path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/>',
    camOff: '<path d="M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196"/><path d="M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2"/><path d="m2 2 20 20"/>',
    share: '<path d="M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3"/><path d="M8 21h8"/><path d="M12 17v4"/><path d="m17 8 5-5"/><path d="M17 3h5v5"/>',
    hand: '<path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
    smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    leave: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
    rec: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
    more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    speaker: '<rect width="18" height="12" x="3" y="3" rx="2"/><rect width="4" height="4" x="3" y="18" rx="1"/><rect width="4" height="4" x="10" y="18" rx="1"/><rect width="4" height="4" x="17" y="18" rx="1"/>',
    sliders: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    pin: '<line x1="12" x2="12" y1="17" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    wifi: '<path d="M5 13a10 10 0 0 1 14 0"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><line x1="12" x2="12.01" y1="20" y2="20"/>',
    userMinus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="22" x2="16" y1="11" y2="11"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    expand: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
    shrink: '<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>'
  };
  function icon(name, cls) {
    return '<svg class="nm-i ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html; // only ever called with trusted static markup
    return n;
  }
  function initials(name) {
    var parts = String(name || '?').trim().split(/\s+/);
    return ((parts[0] || '?').charAt(0) + (parts.length > 1 ? parts[parts.length - 1].charAt(0) : '')).toUpperCase();
  }
  function hue(name) {
    var h = 0, s = String(name || '');
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
    return 200 + (h % 90);
  }
  function avatarBg(name) { return 'hsl(' + hue(name) + ' 42% 38%)'; }
  var REACTIONS = ['👍', '👏', '❤️', '😂', '😮', '🎉'];

  /* Records what the host sees (tiles on a canvas) + everyone's audio mixed, in the HOST'S BROWSER,
     and uploads ~5 second pieces to the LMS. No Docker, no server-side recorder needed. */
  class BrowserRecorder {
    constructor(meet, opts) { this.m = meet; this.url = opts.chunkUrl; this.part = opts.part; this.queue = []; this.sending = false; this.failed = false; this.srcs = new Map(); }
    start() {
      var self = this, W = 960, H = 540;
      this.W = W; this.H = H;
      var c = this.canvas = document.createElement('canvas'); c.width = W; c.height = H; this.g = c.getContext('2d');
      this.ac = new (global.AudioContext || global.webkitAudioContext)();
      try { this.ac.resume(); } catch (e) { /* ignore */ }
      this.dest = this.ac.createMediaStreamDestination();
      this._syncAudio(); this._audioTimer = setInterval(function () { self._syncAudio(); }, 2000);
      try {   // a worker timer is not slowed down when the tab is in the background
        var blob = new Blob(['setInterval(function(){postMessage(1)},83)'], { type: 'text/javascript' });
        this.worker = new Worker(URL.createObjectURL(blob)); this.worker.onmessage = function () { self._draw(); };
      } catch (e) { this._tick = setInterval(function () { self._draw(); }, 83); }
      this._draw();
      var stream = new MediaStream(c.captureStream(12).getVideoTracks().concat(this.dest.stream.getAudioTracks()));
      var types = ['video/webm;codecs=vp8,opus', 'video/webm'];   // VP8: much lighter on teachers' laptops than VP9
      var mime = types.filter(function (t) { return global.MediaRecorder && MediaRecorder.isTypeSupported(t); })[0] || '';
      this.rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 1200000, audioBitsPerSecond: 96000 } : {});
      this.rec.ondataavailable = function (e) { if (e.data && e.data.size) { self.queue.push(e.data); self._pump(); } };
      this.rec.start(5000);
    }
    _syncAudio() {
      var room = this.m.room, LK = this.m.LK, want = new Map(), self = this;
      if (!room) return;
      var add = function (pub) { var t = pub && pub.track && pub.track.mediaStreamTrack; if (t && t.readyState === 'live') want.set(t.id, t); };
      add(room.localParticipant.getTrackPublication(LK.Track.Source.Microphone));
      add(room.localParticipant.getTrackPublication(LK.Track.Source.ScreenShareAudio));
      room.remoteParticipants.forEach(function (p) { p.audioTrackPublications.forEach(add); });
      this.srcs.forEach(function (node, id) { if (!want.has(id)) { try { node.disconnect(); } catch (e) { /* ignore */ } self.srcs.delete(id); } });
      want.forEach(function (t, id) {
        if (self.srcs.has(id)) return;
        try { var n = self.ac.createMediaStreamSource(new MediaStream([t])); n.connect(self.dest); self.srcs.set(id, n); } catch (e) { /* ignore */ }
      });
    }
    _draw() {
      var t0 = performance.now();
      if (this._cost && t0 - (this._last || 0) < this._cost * 3) return;   // drawing is slow on this PC: skip frames instead of freezing the page
      this._drawNow(); this._last = t0; this._cost = performance.now() - t0;
    }
    _drawNow() {
      var g = this.g, W = this.W, H = this.H, items = this.m._recordTiles();
      g.fillStyle = '#0b1424'; g.fillRect(0, 0, W, H);
      if (!items.length) return;
      var main = items.filter(function (i) { return i.main; })[0], rest = items.filter(function (i) { return !i.main; }), rects = [], pad = 8, i;
      if (main) {
        var sw = rest.length ? Math.round(W * 0.2) : 0, mw = W - sw;
        rects.push([main, pad, pad, mw - pad * 2, H - pad * 2]);
        var n = Math.min(rest.length, 5), th = (H - pad) / Math.max(n, 1);
        for (i = 0; i < n; i++) rects.push([rest[i], mw, pad + i * th, sw - pad, th - pad]);
      } else {
        var cnt = items.length, cols = cnt <= 1 ? 1 : cnt <= 4 ? 2 : cnt <= 9 ? 3 : 4, rows = Math.ceil(cnt / cols), cw = W / cols, ch = H / rows;
        for (i = 0; i < cnt; i++) rects.push([items[i], (i % cols) * cw + pad, Math.floor(i / cols) * ch + pad, cw - pad * 2, ch - pad * 2]);
      }
      for (i = 0; i < rects.length; i++) this._tile(rects[i][0].t, rects[i][1], rects[i][2], rects[i][3], rects[i][4]);
    }
    _tile(t, x, y, w, h) {
      var g = this.g, v = t.video, screen = t.el.classList.contains('screen');
      g.save(); g.beginPath(); (g.roundRect ? g.roundRect(x, y, w, h, 12) : g.rect(x, y, w, h)); g.clip();
      g.fillStyle = '#18263f'; g.fillRect(x, y, w, h);
      if (t.track && v.readyState >= 2 && v.videoWidth) {
        var k = (screen ? Math.min : Math.max)(w / v.videoWidth, h / v.videoHeight), dw = v.videoWidth * k, dh = v.videoHeight * k;
        if (t.el.classList.contains('mirror')) { g.translate(x + w, y); g.scale(-1, 1); g.drawImage(v, (w - dw) / 2, (h - dh) / 2, dw, dh); }
        else g.drawImage(v, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
      } else {
        var r = Math.min(w, h) * 0.2; g.fillStyle = t.avs.style.background || '#3a4a8a';
        g.beginPath(); g.arc(x + w / 2, y + h / 2, r, 0, 6.2832); g.fill();
        g.fillStyle = '#fff'; g.font = '600 ' + Math.round(r * 0.8) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t.avs.textContent, x + w / 2, y + h / 2);
      }
      g.restore();
      g.font = '600 15px sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
      var label = t.nm.textContent, tw = Math.min(g.measureText(label).width + 16, w - 12);
      g.fillStyle = 'rgba(5,10,20,.72)'; g.fillRect(x + 8, y + h - 32, tw, 24);
      g.fillStyle = '#fff'; g.fillText(label, x + 16, y + h - 20, tw - 12);
    }
    _pump() {
      var self = this;
      if (this.sending || !this.queue.length) return;
      this.sending = true;
      var blob = this.queue.shift(), tries = 0;
      var send = function () {
        fetch(self.url + '?part=' + encodeURIComponent(self.part), { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/octet-stream' }, body: blob })
          .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); })
          .then(function () { self.sending = false; self._pump(); })
          .catch(function () {
            if (++tries < 4) return setTimeout(send, 1000 * tries);
            self.failed = true; self.sending = false; self.m._toast('Recording upload is failing. Check your connection.', 'err'); self._pump();
          });
      };
      send();
    }
    async stop() {
      var self = this;
      clearInterval(this._audioTimer); clearInterval(this._tick); if (this.worker) this.worker.terminate();
      await new Promise(function (res) { if (!self.rec || self.rec.state === 'inactive') return res(); self.rec.onstop = res; try { self.rec.stop(); } catch (e) { res(); } });
      for (var i = 0; i < 600 && (this.sending || this.queue.length); i++) await new Promise(function (r) { setTimeout(r, 100); });
      try { this.ac.close(); } catch (e) { /* ignore */ }
    }
  }

  class NexMeet {
    constructor(opts) {
      var o = this.o = Object.assign({
        parent: null, api: '', tokenUrl: '', tokenBody: {}, endpoints: {},
        title: 'Live class', name: 'Guest', lockName: false,
        host: false, canEndForAll: false, allowInvite: false, autoFullscreen: false,
        startAudioMuted: false, startVideoMuted: false, pageSize: 12
      }, opts || {});
      if (!o.parent) throw new Error('NexMeet: "parent" element is required');
      if (!global.LivekitClient) throw new Error('NexMeet: livekit-client is not loaded');
      this.LK = global.LivekitClient;
      var api = String(o.api || '').replace(/\/$/, '');
      this.ep = Object.assign({
        token: o.tokenUrl || (api && api + '/token'), control: api && api + '/control',
        recStart: api && api + '/recording/start', recStop: api && api + '/recording/stop', recChunk: api && api + '/recording/chunk',
        invite: api && api + '/embed-link'
      }, o.endpoints || {});
      this.listeners = {};
      this.tiles = new Map();
      this.lastSpoke = new Map();
      this.chat = [];
      this.pre = { audio: null, video: null };
      this.want = { mic: !o.startAudioMuted, cam: !o.startVideoMuted };
      this.st = { page: 0, layout: 'grid', pinned: null, lowData: false, panel: null, unread: 0,
                  lecture: false, host: !!o.host, recording: false, canPublish: true, filter: '' };
      this.root = el('div', 'nm-root');
      o.parent.innerHTML = '';
      o.parent.appendChild(this.root);
      this._onKey = this._onKey.bind(this);
      this._onFs = this._onFs.bind(this);
      this._onHide = function () { if (this.room && !this.leaving) this.room.disconnect(); }.bind(this);
      this._showPrejoin();
    }

    /* ------------------------------------------------------------ events */
    addEventListener(name, fn) { (this.listeners[name] = this.listeners[name] || []).push(fn); }
    on(name, fn) { this.addEventListener(name, fn); return this; }
    emit(name, data) {
      (this.listeners[name] || []).slice().forEach(function (fn) { try { fn(data || {}); } catch (e) { console.error(e); } });
    }
    executeCommand(cmd) {
      if (cmd === 'hangup') return this.leave(false);
      if (cmd === 'toggleAudio') return this._toggleMic();
      if (cmd === 'toggleVideo') return this._toggleCam();
      return null;
    }
    dispose() {
      this.leaving = true;
      document.removeEventListener('keydown', this._onKey);
      document.removeEventListener('fullscreenchange', this._onFs);
      global.removeEventListener('pagehide', this._onHide);
      if (this._ro) this._ro.disconnect();
      this._stopPreview();
      try { if (this.room) this.room.disconnect(); } catch (e) { /* ignore */ }
      this.room = null;
      this.root.remove();
    }

    /* ------------------------------------------------------------ helpers */
    _post(url, body) {
      return fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (d) {
            if (!r.ok) throw new Error(d.error || ('Request failed (' + r.status + ')'));
            return d;
          });
        });
    }
    _control(action, extra) { return this._post(this.ep.control, Object.assign({ action: action }, extra || {})); }
    _toast(msg, kind) {
      if (!this.toasts) return;
      var t = el('div', 'nm-toast ' + (kind || ''));
      t.textContent = msg;
      this.toasts.appendChild(t);
      setTimeout(function () { t.remove(); }, kind === 'err' ? 6500 : 4200);
    }
    _role(p) {
      var r = p && p.attributes && p.attributes.role;
      return r || (String(p && p.identity).indexOf('host-') === 0 ? 'host' : 'student');
    }
    _hand(p) { return !!(p && p.attributes && p.attributes.hand === '1'); }

    /* ------------------------------------------------------------ pre-join */
    _showPrejoin() {
      var self = this, o = this.o;
      this.leaving = false;
      this.root.innerHTML = '';
      var wrap = el('div', 'nm-pre');
      var view = el('div', 'nm-pre-view');
      this.preVideo = el('video'); this.preVideo.autoplay = true; this.preVideo.muted = true; this.preVideo.playsInline = true;
      this.preMsg = el('div', 'nm-pre-msg'); this.preMsg.textContent = 'Starting your camera…';
      var ctl = el('div', 'nm-pre-ctl');
      this.preMic = el('button', 'nm-cb'); this.preCam = el('button', 'nm-cb');
      this.preMic.type = this.preCam.type = 'button';
      this.preMic.onclick = function () { self.want.mic = !self.want.mic; self._syncPre(); };
      this.preCam.onclick = function () { self.want.cam = !self.want.cam; self._syncPre(); };
      ctl.appendChild(this.preMic); ctl.appendChild(this.preCam);
      view.appendChild(this.preVideo); view.appendChild(this.preMsg); view.appendChild(ctl);

      var form = el('div', 'nm-pre-form');
      var h2 = el('h2'); h2.textContent = 'Ready to join?';
      var sub = el('p'); sub.textContent = o.title;
      this.preErr = el('div', 'nm-err'); this.preErr.hidden = true;
      var f1 = el('div', 'nm-field'), l1 = el('label'); l1.textContent = 'Your name';
      this.nameIn = el('input'); this.nameIn.type = 'text'; this.nameIn.maxLength = 60; this.nameIn.value = o.name || '';
      this.nameIn.readOnly = !!o.lockName; this.nameIn.id = 'nm-name-' + Date.now();
      l1.htmlFor = this.nameIn.id; f1.appendChild(l1); f1.appendChild(this.nameIn);
      var f2 = el('div', 'nm-field'), l2 = el('label'); l2.textContent = 'Camera';
      this.camSel = el('select'); l2.htmlFor = this.camSel.id = 'nm-cam-' + Date.now(); f2.appendChild(l2); f2.appendChild(this.camSel);
      var f3 = el('div', 'nm-field'), l3 = el('label'); l3.textContent = 'Microphone';
      this.micSel = el('select'); l3.htmlFor = this.micSel.id = 'nm-mic-' + Date.now(); f3.appendChild(l3); f3.appendChild(this.micSel);
      this.joinBtn = el('button', 'nm-btn'); this.joinBtn.type = 'button'; this.joinBtn.textContent = 'Join class';
      this.joinBtn.onclick = function () { self._join(); };
      this.nameIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') self._join(); });
      var note = el('div', 'nm-note');
      note.textContent = 'You can turn your camera and microphone on or off after joining.';
      [h2, sub, this.preErr, f1, f2, f3, this.joinBtn, note].forEach(function (n) { form.appendChild(n); });
      wrap.appendChild(view); wrap.appendChild(form);
      this.root.appendChild(wrap);
      this._syncPre();
      this._startPreview();
    }

    _syncPre() {
      var hasCam = !!this.pre.video, hasMic = !!this.pre.audio;
      var camOn = hasCam && this.want.cam;
      this.preMic.innerHTML = icon(this.want.mic && hasMic ? 'mic' : 'micOff');
      this.preCam.innerHTML = icon(camOn ? 'cam' : 'camOff');
      this.preMic.classList.toggle('off', !(this.want.mic && hasMic));
      this.preCam.classList.toggle('off', !camOn);
      this.preMic.setAttribute('aria-label', this.want.mic ? 'Turn microphone off' : 'Turn microphone on');
      this.preCam.setAttribute('aria-label', this.want.cam ? 'Turn camera off' : 'Turn camera on');
      this.preVideo.style.visibility = camOn ? 'visible' : 'hidden';
      this.preMsg.hidden = camOn;
      if (!camOn) this.preMsg.textContent = hasCam ? 'Camera is off' : (this.preDenied ? 'Camera is blocked. You can still join and listen, or allow camera access in your browser.' : 'No camera found');
    }

    async _startPreview() {
      var LK = this.LK, self = this;
      this._stopPreview();
      try { this.pre.video = await LK.createLocalVideoTrack({ resolution: LK.VideoPresets.h720.resolution }); this.pre.video.attach(this.preVideo); }
      catch (e) { this.preDenied = true; }
      try { this.pre.audio = await LK.createLocalAudioTrack({ echoCancellation: true, noiseSuppression: true, autoGainControl: true }); }
      catch (e) { /* mic unavailable: allowed, user joins listen-only */ }
      if (!this.preVideo || !this.preVideo.isConnected) { this._stopPreview(); return; }
      this._syncPre();
      this._fillDevices(this.camSel, 'videoinput', this.pre.video, function (id) { return self.pre.video && self.pre.video.setDeviceId(id); });
      this._fillDevices(this.micSel, 'audioinput', this.pre.audio, function (id) { return self.pre.audio && self.pre.audio.setDeviceId(id); });
    }
    async _fillDevices(select, kind, track, apply) {
      try {
        var list = await this.LK.Room.getLocalDevices(kind);
        select.innerHTML = '';
        list.forEach(function (d, i) {
          var op = document.createElement('option');
          op.value = d.deviceId; op.textContent = d.label || (kind === 'videoinput' ? 'Camera ' : 'Microphone ') + (i + 1);
          select.appendChild(op);
        });
        var cur = track && track.mediaStreamTrack && track.mediaStreamTrack.getSettings().deviceId;
        if (cur) select.value = cur;
        select.onchange = function () { apply(select.value); };
        if (!list.length) { var none = document.createElement('option'); none.textContent = 'None found'; select.appendChild(none); select.disabled = true; }
      } catch (e) { select.disabled = true; }
    }
    _stopPreview() {
      ['audio', 'video'].forEach(function (k) {
        if (this.pre[k]) { try { this.pre[k].stop(); } catch (e) { /* ignore */ } this.pre[k] = null; }
      }, this);
    }

    /* ------------------------------------------------------------ join */
    async _fetchToken(name) {
      var body = Object.assign({}, this.o.tokenBody || {}, { name: name });
      return this._post(this.ep.token, body);
    }

    async _join() {
      var self = this, LK = this.LK;
      var name = (this.nameIn.value || '').trim() || this.o.name || 'Guest';
      this.name = name;
      if (this.o.autoFullscreen && this.root.requestFullscreen && !document.fullscreenElement) this.root.requestFullscreen().catch(function () {});
      this.preErr.hidden = true;
      this.joinBtn.disabled = true; this.joinBtn.textContent = 'Joining…';
      try {
        if (!(global.RTCPeerConnection || global.webkitRTCPeerConnection)) throw new Error('This browser does not support video calls. Update Chrome, Edge, Firefox or Safari.');
        var t = await this._fetchToken(name);
        var room = this.room = new LK.Room({
          adaptiveStream: true, dynacast: true, stopLocalTrackOnUnpublish: true,
          videoCaptureDefaults: { resolution: LK.VideoPresets.h720.resolution },
          audioCaptureDefaults: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
          publishDefaults: { simulcast: true, videoSimulcastLayers: [LK.VideoPresets.h180, LK.VideoPresets.h360] }
        });
        this._bindRoom(room);
        await room.connect(t.url, t.token);
        this.st.host = !!t.host; this.st.lecture = !!t.lecture; this.identity = t.identity;
        if (t.title) this.o.title = t.title;
        var perm = room.localParticipant.permissions;
        this.st.canPublish = perm ? !!perm.canPublish : true;
        this._buildRoom();
        await this._publishPreview();
        this._syncAll();
        this.emit('videoConferenceJoined', { roomName: t.room, id: t.identity, displayName: name });
        this.recMode = t.recordMode || 'browser';
        if (t.autoRecord && !room.isRecording) {
          this._startRecording(false).catch(function (e) { self._toast('Recording did not start: ' + e.message, 'err'); });
        }
      } catch (e) {
        console.error('NexMeet join failed', e);
        if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
        try { if (this.room) this.room.disconnect(); } catch (x) { /* ignore */ }
        this.room = null;
        this.preErr.hidden = false; this.preErr.textContent = e.message || 'Could not join the class.';
        this.joinBtn.disabled = false; this.joinBtn.textContent = 'Try again';
        this.emit('errorOccurred', { message: e.message });
      }
    }

    async _publishPreview() {
      var lp = this.room.localParticipant, LK = this.LK, pre = this.pre;
      if (this.preVideo && pre.video) { try { pre.video.detach(this.preVideo); } catch (e) { /* ignore */ } }
      if (!this.st.canPublish) { this._stopPreview(); return; }
      if (pre.video) {
        if (this.want.cam) { try { await lp.publishTrack(pre.video, { source: LK.Track.Source.Camera }); } catch (e) { this._toast('Camera could not start: ' + e.message, 'err'); } }
        else pre.video.stop();
        pre.video = null;
      }
      if (pre.audio) {
        if (this.want.mic) { try { await lp.publishTrack(pre.audio, { source: LK.Track.Source.Microphone }); } catch (e) { this._toast('Microphone could not start: ' + e.message, 'err'); } }
        else pre.audio.stop();
        pre.audio = null;
      }
    }

    /* ------------------------------------------------------------ room events */
    _bindRoom(room) {
      var self = this, E = this.LK.RoomEvent, LK = this.LK;
      var render = function () { self._render(); self._renderPeople(); self._refreshRec(); };
      [E.ParticipantConnected, E.ParticipantDisconnected, E.TrackMuted, E.TrackUnmuted,
       E.LocalTrackPublished, E.LocalTrackUnpublished, E.ParticipantNameChanged].forEach(function (ev) { room.on(ev, render); });
      room.on(E.TrackSubscribed, function (track) {
        if (track.kind === 'audio') { var a = track.attach(); a.dataset.nm = '1'; self.audioHost && self.audioHost.appendChild(a); }
        render();
      });
      room.on(E.TrackUnsubscribed, function (track) {
        if (track.kind === 'audio') track.detach().forEach(function (n) { n.remove(); });
        render();
      });
      room.on(E.TrackPublished, function (pub) {
        if (self.st.lowData && pub.source === LK.Track.Source.Camera) pub.setSubscribed(false);
        render();
      });
      room.on(E.ActiveSpeakersChanged, function (speakers) {
        var now = Date.now();
        speakers.forEach(function (p) { self.lastSpoke.set(p.identity, now); });
        self._updateSpeaking();
        if (room.remoteParticipants.size + 1 > self.o.pageSize) { clearTimeout(self._spk); self._spk = setTimeout(function () { self._render(); }, 1200); }
      });
      room.on(E.ParticipantAttributesChanged, function (changed, p) {
        if (changed && changed.hand === '1' && self.st.host && !p.isLocal) self._toast((p.name || 'A student') + ' raised a hand');
        render();
      });
      room.on(E.ParticipantPermissionsChanged, function (prev, p) {
        if (!p || !p.isLocal) return;
        var can = !!(p.permissions && p.permissions.canPublish);
        if (can !== self.st.canPublish) {
          self.st.canPublish = can;
          self._toast(can ? 'You can now speak. Turn on your microphone when ready.' : 'The host turned off speaking for now.', can ? 'ok' : '');
          self._syncBanners();
        }
        render();
      });
      room.on(E.RoomMetadataChanged, function (md) {
        try { self.st.lecture = !!JSON.parse(md || '{}').lecture; } catch (e) { /* ignore */ }
        self._syncAll(); self._syncBanners();
      });
      room.on(E.RecordingStatusChanged, function () { self._refreshRec(); });
      room.on(E.DataReceived, function (payload, participant, kind, topic) { self._onData(payload, participant, topic); });
      room.on(E.Reconnecting, function () { self._setBanner('reconnect', 'Connection lost. Reconnecting…'); });
      room.on(E.Reconnected, function () { self._setBanner('reconnect', null); });
      room.on(E.AudioPlaybackStatusChanged, function () { self._syncBanners(); });
      room.on(E.MediaDevicesError, function (e) { self._toast('Device problem: ' + (e && e.message ? e.message : 'check camera and microphone permissions'), 'err'); });
      room.on(E.Disconnected, function (reason) { self._onDisconnected(reason); });
    }

    _onData(payload, participant, topic) {
      var m;
      try { m = JSON.parse(new TextDecoder().decode(payload)); } catch (e) { return; }
      if (topic === 'chat' && m && typeof m.t === 'string') {
        this._addChat({ name: (participant && participant.name) || 'Unknown', text: m.t.slice(0, 1000), me: false, ts: Date.now() });
      } else if (topic === 'react' && m && REACTIONS.indexOf(m.e) >= 0) {
        this._float(m.e);
      }
    }

    _onDisconnected(reason) {
      if (this.leaving) return;
      if (this.recorder) this._stopRecording().catch(function () {});
      var D = this.LK.DisconnectReason || {}, msg = 'You were disconnected from the class.', forced = false;
      if (reason === D.ROOM_DELETED) { msg = 'The class has ended.'; forced = true; }
      else if (reason === D.PARTICIPANT_REMOVED) { msg = 'The host removed you from the class.'; forced = true; }
      else if (reason === D.DUPLICATE_IDENTITY) { msg = 'You joined this class from another tab or device.'; forced = true; }
      this.leaving = true;
      this._showEnd(msg, !(reason === D.ROOM_DELETED || reason === D.PARTICIPANT_REMOVED));
      var self = this;
      setTimeout(function () { self.emit('videoConferenceLeft', { reason: reason }); self.emit('readyToClose', { endForAll: false, reason: reason }); }, forced ? 2200 : 800);
    }

    async leave(endForAll) {
      if (this.leaving) return;
      this.leaving = true;
      if (this.recorder) { try { await this._stopRecording(); } catch (e) { /* ignore */ } }
      if (document.fullscreenElement) { try { await document.exitFullscreen(); } catch (e) { /* ignore */ } }
      try { if (this.room) await this.room.disconnect(); } catch (e) { /* ignore */ }
      this._showEnd(endForAll ? 'You ended the class for everyone.' : 'You left the class.', !endForAll);
      this.emit('videoConferenceLeft', {});
      this.emit('readyToClose', { endForAll: !!endForAll });
    }

    _showEnd(message, canRejoin) {
      var self = this, box = el('div', 'nm-end'), inner = el('div');
      var h = el('h2'); h.textContent = message; inner.appendChild(h);
      var p = el('p'); p.textContent = canRejoin ? 'You can rejoin if you left by mistake.' : 'Thanks for joining.'; inner.appendChild(p);
      if (canRejoin) {
        var b = el('button', 'nm-btn'); b.type = 'button'; b.textContent = 'Rejoin class';
        b.onclick = function () { document.removeEventListener('keydown', self._onKey); self.tiles.clear(); self._showPrejoin(); };
        inner.appendChild(b);
      }
      box.appendChild(inner);
      this.root.appendChild(box);
    }

    /* ------------------------------------------------------------ room UI */
    _cb(name, label, onClick) {
      var b = el('button', 'nm-cb', icon(name));
      b.type = 'button'; b.title = label; b.setAttribute('aria-label', label);
      if (onClick) b.onclick = onClick;
      return b;
    }

    _buildRoom() {
      var self = this, o = this.o;
      document.addEventListener('keydown', this._onKey);
      document.addEventListener('fullscreenchange', this._onFs);
      global.addEventListener('pagehide', this._onHide);
      this.root.innerHTML = '';
      var room = el('div', 'nm-room'), col = el('div', 'nm-col');

      var top = el('div', 'nm-top');
      this.titleEl = el('div', 'nm-title'); this.titleEl.textContent = o.title;
      var chips = el('div', 'nm-chips');
      this.chipRec = el('span', 'nm-chip rec'); this.chipRec.textContent = 'Recording'; this.chipRec.hidden = true;
      this.chipLec = el('span', 'nm-chip lecture', icon('lock')); this.chipLec.appendChild(document.createTextNode('Lecture mode')); this.chipLec.hidden = true;
      this.chipCount = el('span', 'nm-chip', icon('users')); this.countTxt = document.createElement('span'); this.chipCount.appendChild(this.countTxt);
      chips.appendChild(this.chipRec); chips.appendChild(this.chipLec); chips.appendChild(this.chipCount);
      top.appendChild(this.titleEl); top.appendChild(chips);

      this.banners = el('div');
      this.stage = el('div', 'nm-stage');
      this.audioHost = el('div', 'nm-audio-host');
      this.room.remoteParticipants.forEach(function (p) {
        p.audioTrackPublications.forEach(function (pub) { if (pub.track && pub.isSubscribed) { var a = pub.track.attach(); self.audioHost.appendChild(a); } });
      });

      var bar = this.bar = el('div', 'nm-bar');
      this.btnMic = this._cb('mic', 'Microphone (M)', function () { self._toggleMic(); });
      this.btnCam = this._cb('cam', 'Camera (V)', function () { self._toggleCam(); });
      this.btnShare = this._cb('share', 'Share your screen', function () { self._toggleShare(); });
      this.btnHand = this._cb('hand', 'Raise hand (H)', function () { self._toggleHand(); });
      var reactWrap = el('span', 'nm-cw'); this.btnReact = this._cb('smile', 'Reactions', function (e) { self._reactMenu(reactWrap, e); });
      reactWrap.appendChild(this.btnReact);
      this.btnChat = this._cb('chat', 'Chat (C)', function () { self._togglePanel('chat'); });
      this.btnPeople = this._cb('users', 'People', function () { self._togglePanel('people'); });
      this.btnRec = this._cb('rec', 'Record this class', function () { self._toggleRecording(); });
      this.btnFs = this._cb('expand', 'Full screen (F)', function () { self._toggleFs(); });
      var moreWrap = el('span', 'nm-cw'); this.btnMore = this._cb('more', 'More options', function (e) { self._moreMenu(moreWrap, e); });
      moreWrap.appendChild(this.btnMore);
      var leaveWrap = el('span', 'nm-cw');
      this.btnLeave = el('button', 'nm-cb leave', icon('leave') + '<span></span>');
      this.btnLeave.type = 'button'; this.btnLeave.setAttribute('aria-label', 'Leave class');
      this.btnLeave.querySelector('span').textContent = 'Leave';
      this.btnLeave.onclick = function (e) { self._leaveMenu(leaveWrap, e); };
      leaveWrap.appendChild(this.btnLeave);

      [this.btnMic, this.btnCam, this.btnShare, el('span', 'nm-sep'), this.btnHand, reactWrap, el('span', 'nm-sep'),
       this.btnChat, this.btnPeople].forEach(function (n) { bar.appendChild(n); });
      if (this.st.host) bar.appendChild(this.btnRec);
      bar.appendChild(this.btnFs); bar.appendChild(moreWrap); bar.appendChild(leaveWrap);

      col.appendChild(top); col.appendChild(this.banners); col.appendChild(this.stage); col.appendChild(bar);
      this.side = this._buildSide();
      room.appendChild(col); room.appendChild(this.side);
      this.toasts = el('div', 'nm-toasts');
      this.root.appendChild(room); this.root.appendChild(this.toasts); this.root.appendChild(this.audioHost);
      this._ro = new ResizeObserver(function () { self._render(); });
      this._ro.observe(this.stage);
      this._togglePanel(null);
      this._render(); this._renderPeople(); this._syncBanners();
    }

    _buildSide() {
      var self = this, side = el('aside', 'nm-side');
      var tabs = el('div', 'nm-tabs');
      this.tabChat = el('button'); this.tabChat.type = 'button'; this.tabChat.textContent = 'Chat'; this.tabChat.onclick = function () { self._togglePanel('chat', true); };
      this.tabPeople = el('button'); this.tabPeople.type = 'button'; this.tabPeople.textContent = 'People'; this.tabPeople.onclick = function () { self._togglePanel('people', true); };
      var close = el('button', 'nm-x', icon('x')); close.type = 'button'; close.setAttribute('aria-label', 'Close panel'); close.onclick = function () { self._togglePanel(null); };
      tabs.appendChild(this.tabChat); tabs.appendChild(this.tabPeople); tabs.appendChild(close);

      this.paneChat = el('div', 'nm-pane');
      this.msgs = el('div', 'nm-msgs'); this.msgs.setAttribute('aria-live', 'polite');
      var inRow = el('div', 'nm-chat-in');
      this.chatIn = el('input'); this.chatIn.type = 'text'; this.chatIn.maxLength = 1000; this.chatIn.placeholder = 'Message everyone'; this.chatIn.setAttribute('aria-label', 'Chat message');
      var send = el('button', '', icon('send')); send.type = 'button'; send.setAttribute('aria-label', 'Send message');
      var doSend = function () { var v = self.chatIn.value.trim(); if (v) { self._sendChat(v); self.chatIn.value = ''; } };
      send.onclick = doSend; this.chatIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') doSend(); });
      inRow.appendChild(this.chatIn); inRow.appendChild(send);
      this.paneChat.appendChild(this.msgs); this.paneChat.appendChild(inRow);

      this.panePeople = el('div', 'nm-pane');
      var find = el('div', 'nm-find'); var fi = el('input'); fi.type = 'text'; fi.placeholder = 'Find a person'; fi.setAttribute('aria-label', 'Find a person');
      fi.oninput = function () { self.st.filter = fi.value.trim().toLowerCase(); self._renderPeople(); };
      find.appendChild(fi);
      this.peopleCount = el('div', 'nm-count'); this.peopleList = el('div', 'nm-people');
      this.panePeople.appendChild(find); this.panePeople.appendChild(this.peopleCount); this.panePeople.appendChild(this.peopleList);
      side.appendChild(tabs); side.appendChild(this.paneChat); side.appendChild(this.panePeople);
      return side;
    }

    _togglePanel(which, forceOpen) {
      if (!forceOpen && which && this.st.panel === which) which = null;
      this.st.panel = which;
      this.side.hidden = !which;
      this.paneChat.hidden = which !== 'chat'; this.panePeople.hidden = which !== 'people';
      this.tabChat.setAttribute('aria-selected', which === 'chat'); this.tabPeople.setAttribute('aria-selected', which === 'people');
      if (which === 'chat') { this.st.unread = 0; this.msgs.scrollTop = this.msgs.scrollHeight; var ci = this.chatIn; setTimeout(function () { ci.focus(); }, 0); }
      if (which === 'people') this._renderPeople();
      this._syncAll();
    }

    /* ------------------------------------------------------------ actions */
    _cannotPublish() { this._toast('Speaking is limited right now. Raise your hand to ask the host.'); }
    async _toggleMic() {
      var lp = this.room && this.room.localParticipant; if (!lp) return;
      if (!this.st.canPublish) return this._cannotPublish();
      try { await lp.setMicrophoneEnabled(!lp.isMicrophoneEnabled); } catch (e) { this._toast('Microphone: ' + e.message, 'err'); }
      this._syncAll();
    }
    async _toggleCam() {
      var lp = this.room && this.room.localParticipant; if (!lp) return;
      if (!this.st.canPublish) return this._cannotPublish();
      try { await lp.setCameraEnabled(!lp.isCameraEnabled); } catch (e) { this._toast('Camera: ' + e.message, 'err'); }
      this._syncAll(); this._render();
    }
    async _toggleShare() {
      var lp = this.room && this.room.localParticipant; if (!lp) return;
      if (!this.st.canPublish || !this._canShare()) return this._toast('Screen sharing is limited to the host for this class.');
      try { await lp.setScreenShareEnabled(!lp.isScreenShareEnabled, { audio: true }); }
      catch (e) { if (e && e.name !== 'NotAllowedError') this._toast('Screen share: ' + e.message, 'err'); }
      this._syncAll(); this._render();
    }
    _canShare() {
      var perm = this.room && this.room.localParticipant.permissions;
      var src = (perm && perm.canPublishSources) || [];
      return !src.length || src.indexOf(3) >= 0;   // 3 = TrackSource.SCREEN_SHARE
    }
    async _toggleHand() {
      var lp = this.room && this.room.localParticipant; if (!lp) return;
      try { await lp.setAttributes({ hand: this._hand(lp) ? '' : '1' }); } catch (e) { this._toast('Could not update hand: ' + e.message, 'err'); }
      this._syncAll(); this._render();
    }
    _sendChat(text) {
      var data = new TextEncoder().encode(JSON.stringify({ t: text }));
      this.room.localParticipant.publishData(data, { reliable: true, topic: 'chat' }).catch(function () {});
      this._addChat({ name: 'You', text: text, me: true, ts: Date.now() });
    }
    _sendReaction(e) {
      var data = new TextEncoder().encode(JSON.stringify({ e: e }));
      this.room.localParticipant.publishData(data, { reliable: true, topic: 'react' }).catch(function () {});
      this._float(e);
    }
    async _startRecording(force) {
      if (this.recorder) return;
      var d = await this._post(this.ep.recStart, { force: !!force });
      this.recMode = d.mode || this.recMode;
      if (d.mode === 'browser') {
        if (!d.started) { if (force) throw new Error('Could not start the recording.'); return; }   // another host is already recording
        this.recorder = new BrowserRecorder(this, { chunkUrl: this.ep.recChunk, part: d.part });
        this.recorder.start();
        try { await this.room.localParticipant.setAttributes({ rec: '1' }); } catch (e) { /* ignore */ }
        global.onbeforeunload = function (ev) { ev.preventDefault(); ev.returnValue = ''; return ''; };
        this._toast('Recording started. Keep this tab open until the class ends.', 'ok');
        this._refreshRec();
      } else this._toast('Starting the recording…');
    }
    async _stopRecording() {
      if (this.recorder) {
        var r = this.recorder; this.recorder = null;
        global.onbeforeunload = null;
        try { await this.room.localParticipant.setAttributes({ rec: '' }); } catch (e) { /* ignore */ }
        this._refreshRec();
        this._toast('Saving the recording…');
        await r.stop();
        await this._post(this.ep.recStop, { part: r.part });
        this._toast('Recording saved. It will appear in Recordings.', 'ok');
        return;
      }
      await this._post(this.ep.recStop);
      this._toast('Stopping the recording…');
    }
    async _toggleRecording() {
      if (this.recBusy) return;
      this.recBusy = true; this._syncAll();
      try {
        if (this.recorder || (this.st.recording && this.recMode === 'egress')) await this._stopRecording();
        else if (this.st.recording) this._toast('Another host is already recording this class.');
        else await this._startRecording(true);
      } catch (e) { this._toast(e.message, 'err'); }
      this.recBusy = false; this._syncAll();
    }
    _refreshRec() {
      if (!this.room) return;
      var was = this.st.recording, on = !!this.recorder || !!this.room.isRecording, self = this;
      if (!on) this._all().forEach(function (p) { if (p.attributes && p.attributes.rec === '1' && self._role(p) === 'host') on = true; });
      this.st.recording = on;
      if (on && !was && !this.st.host) this._toast('This class is being recorded.');
      this._syncAll();
    }
    _toggleFs() {
      if (!this.root.requestFullscreen) return this._toast('Full screen is not supported in this browser.');
      if (document.fullscreenElement) document.exitFullscreen(); else this.root.requestFullscreen().catch(function () {});
    }
    _onFs() { if (this.btnFs) this.btnFs.innerHTML = icon(document.fullscreenElement ? 'shrink' : 'expand'); }
    _recordTiles() {
      var out = [], mainBox = this.mainBox;
      if (!this.stage) return out;
      this.stage.querySelectorAll('.nm-tile').forEach(function (n) {
        if (n._nm && n.offsetParent !== null) out.push({ t: n._nm, main: !!(mainBox && mainBox.contains(n)) });
      });
      return out;
    }
    _setLowData(on) {
      var LK = this.LK;
      this.st.lowData = on;
      this.room.remoteParticipants.forEach(function (p) {
        p.videoTrackPublications.forEach(function (pub) { if (pub.source === LK.Track.Source.Camera) pub.setSubscribed(!on); });
      });
      if (on && this.room.localParticipant.isCameraEnabled) this.room.localParticipant.setCameraEnabled(false);
      this._toast(on ? 'Data saver on: other cameras are hidden, audio and screen share continue.' : 'Data saver off.');
      this._render(); this._syncAll();
    }
    _onKey(e) {
      if (!this.room || this.leaving || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target && e.target.tagName; if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') return;
      var k = (e.key || '').toLowerCase();
      if (k === 'm') this._toggleMic(); else if (k === 'v') this._toggleCam(); else if (k === 'h') this._toggleHand(); else if (k === 'c') this._togglePanel('chat'); else if (k === 'f') this._toggleFs();
    }

    /* ------------------------------------------------------------ menus & dialogs */
    _closeMenus() { this.root.querySelectorAll('.nm-menu').forEach(function (m) { m.remove(); }); }
    _openMenu(wrap, content) {
      var self = this, had = wrap.querySelector('.nm-menu');
      this._closeMenus();
      if (had) return;
      var m = el('div', 'nm-menu'); m.appendChild(content); wrap.appendChild(m);
      setTimeout(function () {
        var off = function (ev) { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('click', off, true); } };
        document.addEventListener('click', off, true);
      }, 0);
      m.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') self._closeMenus(); });
      var first = m.querySelector('button'); if (first) first.focus();
    }
    _menuItems(items) {
      var self = this, box = document.createElement('div');
      items.forEach(function (it) {
        if (!it) return;
        var b = el('button', it.danger ? 'danger' : '', icon(it.icon)); b.type = 'button';
        b.appendChild(document.createTextNode(it.label));
        b.onclick = function () { self._closeMenus(); it.run(); };
        box.appendChild(b);
      });
      return box;
    }
    _reactMenu(wrap) {
      var self = this, box = el('div', 'nm-react');
      REACTIONS.forEach(function (r) {
        var b = el('button'); b.type = 'button'; b.textContent = r; b.setAttribute('aria-label', 'React ' + r);
        b.onclick = function () { self._closeMenus(); self._sendReaction(r); };
        box.appendChild(b);
      });
      this._openMenu(wrap, box);
    }
    _moreMenu(wrap) {
      var self = this, host = this.st.host, items = [
        { icon: this.st.layout === 'grid' ? 'speaker' : 'grid', label: this.st.layout === 'grid' ? 'Speaker view' : 'Grid view', run: function () { self.st.layout = self.st.layout === 'grid' ? 'speaker' : 'grid'; self.st.page = 0; self._render(); } },
        { icon: 'wifi', label: this.st.lowData ? 'Turn off data saver' : 'Data saver (audio only)', run: function () { self._setLowData(!self.st.lowData); } },
        { icon: 'sliders', label: 'Camera, mic and speaker', run: function () { self._settings(); } }
      ];
      if (host) {
        items.push({ icon: 'micOff', label: 'Mute everyone', run: function () { self._control('mute_all').then(function (d) { self._toast('Muted ' + d.muted + (d.muted === 1 ? ' microphone.' : ' microphones.'), 'ok'); }).catch(function (e) { self._toast(e.message, 'err'); }); } });
        items.push({ icon: 'lock', label: this.st.lecture ? 'End lecture mode' : 'Lecture mode (host speaks)', run: function () { self._control('lecture', { on: !self.st.lecture }).then(function () { self._toast(self.st.lecture ? 'Everyone can speak again.' : 'Lecture mode on. Students can raise a hand to speak.', 'ok'); }).catch(function (e) { self._toast(e.message, 'err'); }); } });
        if (this.ep.invite) items.push({ icon: 'link', label: 'Invite guests or embed', run: function () { self._invite(); } });
      }
      this._openMenu(wrap, this._menuItems(items));
    }
    _leaveMenu(wrap) {
      var self = this;
      if (!(this.st.host && this.o.canEndForAll)) { this.leave(false); return; }
      this._openMenu(wrap, this._menuItems([
        { icon: 'leave', label: 'Leave, keep class open', run: function () { self.leave(false); } },
        { icon: 'x', label: 'End class for everyone', danger: true, run: function () { if (global.confirm('End this class for everyone? Recording will stop and students will be disconnected.')) self.leave(true); } }
      ]));
    }
    _modal(title, build) {
      var self = this, ov = el('div', 'nm-ov'), m = el('div', 'nm-modal');
      m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
      var h = el('h3'); h.textContent = title; m.appendChild(h);
      var close = function () { ov.remove(); };
      build(m, close);
      var row = el('div', 'row'), done = el('button', 'nm-btn ghost sm'); done.type = 'button'; done.textContent = 'Close'; done.onclick = close;
      row.appendChild(done); m.appendChild(row);
      ov.appendChild(m); ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
      this.root.appendChild(ov); done.focus();
    }
    async _settings() {
      var self = this, room = this.room, LK = this.LK;
      var kinds = [['audioinput', 'Microphone'], ['videoinput', 'Camera'], ['audiooutput', 'Speaker']];
      var lists = {};
      for (var i = 0; i < kinds.length; i++) { try { lists[kinds[i][0]] = await LK.Room.getLocalDevices(kinds[i][0]); } catch (e) { lists[kinds[i][0]] = []; } }
      this._modal('Devices', function (m) {
        kinds.forEach(function (k) {
          var list = lists[k[0]]; if (!list.length) return;
          var f = el('div', 'nm-field'), l = el('label'), s = el('select'); l.textContent = k[1]; s.id = 'nm-s-' + k[0]; l.htmlFor = s.id;
          list.forEach(function (d, idx) { var op = document.createElement('option'); op.value = d.deviceId; op.textContent = d.label || (k[1] + ' ' + (idx + 1)); s.appendChild(op); });
          try { var cur = room.getActiveDevice(k[0]); if (cur) s.value = cur; } catch (e) { /* ignore */ }
          s.onchange = function () { room.switchActiveDevice(k[0], s.value).catch(function (e) { self._toast('Could not switch device: ' + e.message, 'err'); }); };
          f.appendChild(l); f.appendChild(s); m.appendChild(f);
        });
      });
    }
    _invite() {
      var self = this;
      this._post(this.ep.invite).then(function (d) {
        self._modal('Invite guests or embed this class', function (m) {
          var mk = function (label, value, rows) {
            var f = el('div', 'nm-field'), l = el('label'); l.textContent = label;
            var t = rows ? el('textarea') : el('input'); if (rows) t.rows = rows; else t.type = 'text';
            t.readOnly = true; t.value = value; t.onfocus = function () { t.select(); };
            var b = el('button', 'nm-btn ghost sm', icon('copy')); b.type = 'button'; b.appendChild(document.createTextNode('Copy'));
            b.onclick = function () { t.select(); (navigator.clipboard ? navigator.clipboard.writeText(value) : Promise.reject()).catch(function () { document.execCommand('copy'); }).then(function () { self._toast(label + ' copied.', 'ok'); }); };
            f.appendChild(l); f.appendChild(t); f.appendChild(b); return f;
          };
          m.appendChild(mk('Guest link', d.url));
          m.appendChild(mk('Embed code (iframe)', d.iframe, 4));
          var n = el('div', 'nm-note'); n.textContent = 'Guests need no login. The link expires in ' + d.expires_hours + ' hours and only works while the class is open.'; m.appendChild(n);
        });
      }).catch(function (e) { self._toast(e.message, 'err'); });
    }

    /* ------------------------------------------------------------ banners */
    _setBanner(key, text, actionLabel, action, info) {
      this._banners = this._banners || {};
      if (this._banners[key]) { this._banners[key].remove(); delete this._banners[key]; }
      if (!text || !this.banners) return;
      var b = el('div', 'nm-banner' + (info ? ' info' : '')); b.appendChild(document.createTextNode(text));
      if (actionLabel) { var a = el('button', 'nm-btn sm ghost'); a.type = 'button'; a.textContent = actionLabel; a.onclick = action; b.appendChild(a); }
      this.banners.appendChild(b); this._banners[key] = b;
    }
    _syncBanners() {
      var self = this, room = this.room; if (!room) return;
      this._setBanner('audio', room.canPlaybackAudio ? null : 'Your browser is blocking class audio.', 'Enable audio', function () { room.startAudio().then(function () { self._syncBanners(); }); });
      var listen = this.st.lecture && !this.st.canPublish && !this.st.host;
      this._setBanner('listen', listen ? 'Lecture mode: only the host can speak right now. Raise your hand to ask a question.' : null,
        listen ? 'Raise hand' : null, function () { self._toggleHand(); }, true);
    }

    /* ------------------------------------------------------------ chat & reactions */
    _addChat(m) {
      this.chat.push(m); if (this.chat.length > 300) this.chat.shift();
      var row = el('div', 'nm-msg' + (m.me ? ' me' : '')), who = el('div', 'who'), b = document.createElement('b'), t = document.createElement('span'), txt = el('div', 'txt');
      b.textContent = m.name; t.textContent = new Date(m.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); txt.textContent = m.text;
      who.appendChild(b); who.appendChild(t); row.appendChild(who); row.appendChild(txt);
      var near = this.msgs.scrollHeight - this.msgs.scrollTop - this.msgs.clientHeight < 80;
      this.msgs.appendChild(row);
      while (this.msgs.children.length > 300) this.msgs.firstChild.remove();
      if (near || m.me) this.msgs.scrollTop = this.msgs.scrollHeight;
      if (!m.me && this.st.panel !== 'chat') { this.st.unread++; this._syncAll(); }
    }
    _float(emoji) {
      if (!this.stage) return;
      var f = el('div', 'nm-float'); f.textContent = emoji; f.style.left = (8 + Math.random() * 72) + '%';
      this.stage.appendChild(f); setTimeout(function () { f.remove(); }, 2700);
    }

    /* ------------------------------------------------------------ stage rendering */
    _all() { return [this.room.localParticipant].concat(Array.from(this.room.remoteParticipants.values())); }
    _screenPub(p) {
      var pub = p.getTrackPublication(this.LK.Track.Source.ScreenShare);
      return pub && pub.track && !pub.isMuted ? pub : null;
    }
    _ordered() {
      var self = this, now = Date.now(), list = this._all(), big = list.length > this.o.pageSize;
      var rank = function (p) {
        var s = 0;
        if (p.identity === self.st.pinned) s += 1e6;
        if (self._role(p) === 'host') s += 1e5;
        if (p.isLocal) s += 5e4;
        if (self._hand(p)) s += 1e4;
        if (big && now - (self.lastSpoke.get(p.identity) || 0) < 15000) s += 2e4;
        return s;
      };
      var idx = new Map(list.map(function (p, i) { return [p.identity, i]; }));
      return list.sort(function (a, b) { return (rank(b) - rank(a)) || (idx.get(a.identity) - idx.get(b.identity)); });
    }
    _render() {
      var self = this;
      if (!this.room || !this.stage || this._raf) return;
      this._raf = requestAnimationFrame(function () { self._raf = 0; self._renderNow(); });
    }
    _renderNow() {
      if (!this.room || !this.stage) return;
      var self = this, all = this._ordered(), cam = all.map(function (p) { return { key: p.identity + ':cam', p: p, kind: 'cam' }; });
      this.countTxt.textContent = all.length + (all.length === 1 ? ' person' : ' people');
      var main = null, pinned = all.find(function (p) { return p.identity === self.st.pinned; });
      if (pinned) main = { p: pinned, kind: this._screenPub(pinned) ? 'screen' : 'cam' };
      if (!main) { var sh = all.find(function (p) { return self._screenPub(p); }); if (sh) main = { p: sh, kind: 'screen' }; }
      if (!main && this.st.layout === 'speaker') {
        var sp = all.slice().sort(function (a, b) { return (self.lastSpoke.get(b.identity) || 0) - (self.lastSpoke.get(a.identity) || 0); })[0];
        main = { p: sp || all[0], kind: 'cam' };
      }
      var narrow = this.stage.clientWidth < 560;
      var visible = new Map(), pagerHtml = null, mainTile = null, others;

      if (main) {
        mainTile = { key: main.p.identity + ':' + main.kind, p: main.p, kind: main.kind };
        others = cam.filter(function (t) { return t.key !== mainTile.key; });
      } else others = cam;
      var size = main ? Math.max(3, this.o.pageSize - 6) : this.o.pageSize;
      var pages = Math.max(1, Math.ceil(others.length / size));
      this.st.page = Math.min(this.st.page, pages - 1);
      var slice = others.slice(this.st.page * size, this.st.page * size + size);

      var grid = this.grid, spot = this.spot;
      if (!this.stageBuilt) {
        this.stage.innerHTML = '';
        this.grid = el('div', 'nm-grid'); this.spot = el('div', 'nm-spot');
        this.mainBox = el('div', 'nm-spot-main'); this.strip = el('div', 'nm-strip');
        this.spot.appendChild(this.mainBox); this.spot.appendChild(this.strip);
        this.pager = el('div', 'nm-pager');
        this.stage.appendChild(this.grid); this.stage.appendChild(this.spot); this.stage.appendChild(this.pager);
        this.stageBuilt = true; grid = this.grid; spot = this.spot;
      }
      grid.hidden = !!main; spot.hidden = !main;
      var target = main ? this.strip : grid;
      if (main) { visible.set(mainTile.key, mainTile); this._place(this.mainBox, [mainTile]); }
      slice.forEach(function (t) { visible.set(t.key, t); });
      this._place(target, slice);
      if (!main) {
        var n = slice.length, cols = narrow ? (n <= 2 ? 1 : 2) : (n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : n <= 16 ? 4 : 5);
        grid.style.setProperty('--nm-cols', cols);
      }
      // drop tiles that are no longer shown (releases their video elements)
      this.tiles.forEach(function (t, key) {
        if (!visible.has(key)) { self._unbind(t); t.el.remove(); self.tiles.delete(key); }
      });
      visible.forEach(function (info, key) { self._updateTile(self.tiles.get(key), info); });
      this.pager.hidden = pages <= 1;
      if (pages > 1) {
        this.pager.innerHTML = '';
        var prev = el('button', '', icon('left')), next = el('button', '', icon('right')), lab = el('span');
        prev.type = next.type = 'button'; prev.setAttribute('aria-label', 'Previous page'); next.setAttribute('aria-label', 'Next page');
        prev.disabled = this.st.page === 0; next.disabled = this.st.page >= pages - 1;
        prev.onclick = function () { self.st.page--; self._render(); }; next.onclick = function () { self.st.page++; self._render(); };
        lab.textContent = 'Page ' + (this.st.page + 1) + ' of ' + pages + ' · ' + others.length + ' more';
        this.pager.appendChild(prev); this.pager.appendChild(lab); this.pager.appendChild(next);
      }
      if (this.chipCount) this.chipCount.title = all.length + ' in this class';
    }
    _place(container, infos) {
      var self = this;
      infos.forEach(function (info, i) {
        var t = self.tiles.get(info.key) || self._makeTile(info);
        var at = container.children[i];
        if (t.el !== at) container.insertBefore(t.el, at || null);
      });
      while (container.children.length > infos.length) container.removeChild(container.lastElementChild);
    }
    _makeTile(info) {
      var self = this, node = el('div', 'nm-tile');
      var video = el('video'); video.autoplay = true; video.playsInline = true; video.muted = true;
      var av = el('div', 'nm-avatar'), avs = document.createElement('span'); av.appendChild(avs);
      var hand = el('div', 'nm-hand', icon('hand')); hand.appendChild(document.createTextNode('Hand raised'));
      var tag = el('div', 'nm-tag'), mic = el('span'), nm = el('span', 'nm-name'), hostB = el('span', 'nm-badge-host'); hostB.textContent = 'Host';
      tag.appendChild(mic); tag.appendChild(nm); tag.appendChild(hostB);
      var pin = el('button', 'nm-pin', icon('pin')); pin.type = 'button'; pin.setAttribute('aria-label', 'Pin');
      pin.onclick = function () { var id = info.p.identity; self.st.pinned = self.st.pinned === id ? null : id; self.st.page = 0; self._render(); };
      [video, av, hand, tag, pin].forEach(function (n) { node.appendChild(n); });
      var t = { el: node, video: video, avs: avs, mic: mic, nm: nm, hostB: hostB, pin: pin, track: null, key: info.key };
      node._nm = t; this.tiles.set(info.key, t);
      return t;
    }
    _unbind(t) { if (t.track) { try { t.track.detach(t.video); } catch (e) { /* ignore */ } t.track = null; } }
    _updateTile(t, info) {
      if (!t) return;
      var p = info.p, LK = this.LK, screen = info.kind === 'screen';
      var name = p.name || p.identity, label = screen ? name + "'s screen" : name + (p.isLocal ? ' (You)' : '');
      t.nm.textContent = label; t.avs.textContent = initials(name); t.avs.style.background = avatarBg(name);
      t.hostB.hidden = screen || this._role(p) !== 'host';
      var src = screen ? LK.Track.Source.ScreenShare : LK.Track.Source.Camera;
      var pub = p.getTrackPublication(src), track = pub && pub.track && !pub.isMuted ? pub.track : null;
      if (t.track !== track) { this._unbind(t); t.track = track; if (track) track.attach(t.video); }
      var micPub = p.getTrackPublication(LK.Track.Source.Microphone), micOff = !screen && !(micPub && !micPub.isMuted);
      t.mic.innerHTML = screen ? icon('share') : icon(micOff ? 'micOff' : 'mic', micOff ? 'muted' : '');
      t.el.classList.toggle('has-video', !!track);
      t.el.classList.toggle('mirror', p.isLocal && !screen);
      t.el.classList.toggle('screen', screen);
      t.el.classList.toggle('hand', !screen && this._hand(p));
      t.el.classList.toggle('pinned', this.st.pinned === p.identity);
      t.el.classList.toggle('speaking', !screen && !!p.isSpeaking);
      t.pin.setAttribute('aria-label', this.st.pinned === p.identity ? 'Unpin' : 'Pin');
    }
    _updateSpeaking() {
      if (!this.room) return;
      var byId = new Map(this._all().map(function (p) { return [p.identity, p]; }));
      this.tiles.forEach(function (t, key) {
        if (key.slice(-4) !== ':cam') return;
        var p = byId.get(key.slice(0, -4));
        t.el.classList.toggle('speaking', !!(p && p.isSpeaking));
      });
    }

    /* ------------------------------------------------------------ people panel */
    _renderPeople() {
      if (!this.room || !this.peopleList || this.st.panel !== 'people') return;
      var self = this, LK = this.LK, isHost = this.st.host, f = this.st.filter;
      var list = this._all().filter(function (p) { return !f || String(p.name || p.identity).toLowerCase().indexOf(f) >= 0; });
      list.sort(function (a, b) {
        return ((self._role(b) === 'host') - (self._role(a) === 'host')) || (self._hand(b) - self._hand(a)) || String(a.name).localeCompare(String(b.name));
      });
      this.peopleCount.textContent = this._all().length + ' in this class';
      this.peopleList.innerHTML = '';
      list.forEach(function (p) {
        var row = el('div', 'nm-row'), av = el('div', 'av'), nm = el('div', 'nm-rn');
        av.textContent = initials(p.name); av.style.background = avatarBg(p.name);
        nm.textContent = (p.name || p.identity) + (p.isLocal ? ' (You)' : '');
        row.appendChild(av); row.appendChild(nm);
        if (self._role(p) === 'host') { var hb = el('span', 'nm-badge-host'); hb.textContent = 'Host'; row.appendChild(hb); }
        if (self._hand(p)) row.insertAdjacentHTML('beforeend', icon('hand', 'hand'));
        var micPub = p.getTrackPublication(LK.Track.Source.Microphone), micOn = micPub && !micPub.isMuted;
        row.insertAdjacentHTML('beforeend', icon(micOn ? 'mic' : 'micOff', micOn ? '' : 'bad'));
        if (isHost && !p.isLocal && self._role(p) !== 'host') {
          var acts = el('div', 'acts'), canPub = !!(p.permissions && p.permissions.canPublish);
          var add = function (ic, label, cls, fn) { var b = el('button', cls || '', icon(ic)); b.type = 'button'; b.title = label; b.setAttribute('aria-label', label + ' ' + p.name); b.onclick = fn; acts.appendChild(b); };
          var run = function (action) { return function () { self._control(action, { identity: p.identity }).catch(function (e) { self._toast(e.message, 'err'); }); }; };
          if (!canPub) add('mic', 'Allow to speak', 'go', run('allow_speak'));
          else if (self.st.lecture) add('lock', 'Stop speaking', '', run('revoke_speak'));
          if (micOn) add('micOff', 'Mute', '', run('mute'));
          add('userMinus', 'Remove', '', function () { if (global.confirm('Remove ' + p.name + ' from this class?')) run('remove')(); });
          row.appendChild(acts);
        }
        self.peopleList.appendChild(row);
      });
    }

    /* ------------------------------------------------------------ control sync */
    _syncAll() {
      var room = this.room; if (!room || !this.btnMic) return;
      var lp = room.localParticipant, can = this.st.canPublish;
      var set = function (btn, name, cls, on) { btn.innerHTML = icon(name) + (btn.querySelector('span') ? btn.querySelector('span').outerHTML : ''); btn.classList.remove('off', 'on', 'live', 'warn'); if (cls) btn.classList.add(cls); };
      var micOn = lp.isMicrophoneEnabled, camOn = lp.isCameraEnabled;
      set(this.btnMic, micOn ? 'mic' : 'micOff', micOn ? '' : 'off');
      set(this.btnCam, camOn ? 'cam' : 'camOff', camOn ? '' : 'off');
      this.btnMic.disabled = this.btnCam.disabled = !can;
      this.btnMic.title = can ? 'Microphone (M)' : 'Speaking is limited. Raise your hand to ask.';
      this.btnCam.title = can ? 'Camera (V)' : 'Camera is limited. Raise your hand to ask.';
      this.btnMic.setAttribute('aria-pressed', !!micOn); this.btnCam.setAttribute('aria-pressed', !!camOn);
      var shareOk = this.st.host || this._canShare();
      this.btnShare.hidden = !shareOk; this.btnShare.disabled = !can;
      set(this.btnShare, 'share', lp.isScreenShareEnabled ? 'on' : '');
      this.btnShare.title = lp.isScreenShareEnabled ? 'Stop sharing' : 'Share your screen';
      set(this.btnHand, 'hand', this._hand(lp) ? 'warn' : '');
      this.btnHand.title = this._hand(lp) ? 'Lower hand (H)' : 'Raise hand (H)';
      this.btnHand.setAttribute('aria-pressed', this._hand(lp));
      set(this.btnChat, 'chat', this.st.panel === 'chat' ? 'on' : '');
      set(this.btnPeople, 'users', this.st.panel === 'people' ? 'on' : '');
      this._badge(this.btnChat, this.st.unread);
      var hands = this._all().filter(function (p) { return !p.isLocal; }).filter(this._hand).length;
      this._badge(this.btnPeople, this.st.host ? hands : 0);
      set(this.btnRec, 'rec', this.st.recording ? 'live' : '');
      this.btnRec.title = this.st.recording ? 'Stop recording' : 'Record this class';
      this.btnRec.disabled = !!this.recBusy;
      this.chipRec.hidden = !this.st.recording;
      this.chipLec.hidden = !this.st.lecture;
    }
    _badge(btn, n) {
      var d = btn.querySelector('.dot');
      if (!n) { if (d) d.remove(); return; }
      if (!d) { d = el('span', 'dot'); btn.appendChild(d); }
      d.textContent = n > 9 ? '9+' : String(n);
    }
  }

  NexMeet.version = '1.0.0';
  global.NexMeet = NexMeet;
})(window);
