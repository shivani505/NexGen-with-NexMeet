/* NexMeetEmbed - drop a NexGen live class into ANY web page.
 *
 *   <div id="class"></div>
 *   <script src="https://YOUR-LMS/static/js/nexmeet-embed.js"></script>
 *   <script>
 *     const m = NexMeetEmbed.mount('#class', { url: 'https://YOUR-LMS/embed/join/<signed-token>', height: '640px' });
 *     m.on('joined', e => console.log('joined', e.name));
 *     m.on('left',   () => console.log('left'));
 *   </script>
 *
 * Get the url from the "Invite guests or embed" option inside a class (host only).
 */
(function (global) {
  'use strict';
  function mount(target, opts) {
    var host = typeof target === 'string' ? document.querySelector(target) : target;
    if (!host) throw new Error('NexMeetEmbed: container not found');
    if (!opts || !opts.url) throw new Error('NexMeetEmbed: "url" is required');
    var frame = document.createElement('iframe');
    frame.src = opts.url;
    frame.allow = 'camera; microphone; display-capture; autoplay; fullscreen; clipboard-write';
    frame.setAttribute('allowfullscreen', 'true');
    frame.title = opts.title || 'Live class';
    frame.style.cssText = 'border:0;width:100%;border-radius:12px;height:' + (opts.height || '640px');
    var handlers = {}, origin = new URL(opts.url, location.href).origin;
    function onMessage(e) {
      if (e.origin !== origin || e.source !== frame.contentWindow || !e.data || e.data.source !== 'nexmeet') return;
      (handlers[e.data.event] || []).forEach(function (fn) { fn(e.data); });
    }
    global.addEventListener('message', onMessage);
    host.innerHTML = ''; host.appendChild(frame);
    return {
      iframe: frame,
      on: function (name, fn) { (handlers[name] = handlers[name] || []).push(fn); return this; },
      destroy: function () { global.removeEventListener('message', onMessage); frame.remove(); }
    };
  }
  global.NexMeetEmbed = { mount: mount };
})(window);
