// The link between this TV and one phone, made by scanning a QR code on the TV. Every use of a phone goes through it:
// the remote (phone-remote.js + remote.html) and ordering meals (Demo.dc.html, "Meals from the phone" + meals.html).
// Both halves are in this file, so they always speak the same way. The bedside screens use the same file for their
// phone remote (bedside repo, public/phone-link.js): change both.
//
// - The TV makes a random secret and shows it only in the QR code, after the "#", which browsers never send to a
//   server. Both sides make a room id and an AES-GCM key from it, so the relay (bedside repo, remote-relay/) only
//   passes along bytes it can't read or forge.
// - A code works for 2 minutes and for one phone. A link ends after 10 minutes without use, or 2 hours in all.
// - A phone that loses the connection (or a TV that does) has 30 seconds to come back by itself, and only that same
//   phone: it made its own id when it joined, which nobody else has seen. After that the code must be scanned again.
//   The relay may still hold the lost connection, so both sides meet again in the next room of the same secret.
//
//   TV:    var link = CAREINN_LINK.host({ page, query(), change(state), joined(again), message(m), base, relay })
//          (base: where the page is, relay: another relay; both are optional)
//          link.start(), link.stop(reason), link.send(m), link.state() → { phase, url, seen, left, reason }
//          phase: off → starting → waiting (code on screen) → connected ⇄ lost (left: seconds to come back)
//   Phone: var me = CAREINN_LINK.phone(name)           what the code says (kept for a reload of the page): { l, c },
//                                                    and `of`, this phone's own id on it
//          me.join({ change(phase, left), joined(again), message(m), end(kind) }), me.send(m), me.leave()
//
// Written without newer syntax (?. and ??): hospital TVs from 2020 have an old browser.
(function (root) {
  if (typeof document === 'undefined' || root.CAREINN_LINK) return;

  var RELAY = 'wss://careinn-remote.abalfaqih.workers.dev';
  var PAGES = 'https://tv.careinn.com'; // for a phone when these screens run on localhost, which it can't open
  var PAIR_MS = 2 * 60 * 1000, IDLE_MS = 10 * 60 * 1000, MAX_MS = 2 * 60 * 60 * 1000;
  var BACK_MS = 30 * 1000;              // to come back after losing the connection
  var PING_MS = 4000, SILENT_MS = 10000; // the phone's sign of life; silent this long: the connection is lost
  var RETRY_MS = 1000, HELLO_MS = 5000;
  var HOPS = 4;                         // how many rooms ahead the phone looks for the TV
  var PART = 5000;                      // bytes in one message: the relay takes 8192 characters, sealed

  // ---------- secret, room and sealing ----------
  var subtle = root.crypto && root.crypto.subtle;
  function utf8(s) { return new TextEncoder().encode(s); }
  function toB64(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function fromB64(s) {
    var b = atob(s.replace(/-/g, '+').replace(/_/g, '/')), o = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) o[i] = b.charCodeAt(i);
    return o;
  }
  function token() { return toB64(root.crypto.getRandomValues(new Uint8Array(16))); }
  function sha(text) { return subtle.digest('SHA-256', utf8(text)).then(function (h) { return new Uint8Array(h); }); }
  function keyOf(secret) {
    return sha('careinn-remote-key:' + secret).then(function (h) { return subtle.importKey('raw', h, 'AES-GCM', false, ['encrypt', 'decrypt']); });
  }
  function roomOf(secret, hop) {
    return sha('careinn-remote-room:' + secret + (hop ? ':' + hop : '')).then(function (h) {
      return Array.prototype.map.call(h, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    });
  }
  // One message as sealed texts. A long one (a menu) goes in parts: 1, its number, which part, of how many, the bytes.
  var partNo = 0;
  function seal(k, msg) {
    var all = utf8(JSON.stringify(msg)), list = [];
    if (all.length <= PART) list.push(all);
    else {
      var n = Math.ceil(all.length / PART);
      partNo = (partNo + 1) % 256;
      for (var i = 0; i < n; i++) {
        var some = all.subarray(i * PART, (i + 1) * PART), b = new Uint8Array(some.length + 4);
        b.set([1, partNo, i, n]); b.set(some, 4);
        list.push(b);
      }
    }
    return Promise.all(list.map(function (bytes) {
      var iv = root.crypto.getRandomValues(new Uint8Array(12));
      return subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, bytes).then(function (ct) { return toB64(iv) + '.' + toB64(new Uint8Array(ct)); });
    }));
  }
  // Opens what arrives on one connection. Null: not sealed with this key, or a part of a message still on its way.
  function opener(k) {
    var no = -1, got = [];
    return function (raw) {
      return Promise.resolve().then(function () {
        var p = raw.split('.');
        return subtle.decrypt({ name: 'AES-GCM', iv: fromB64(p[0]) }, k, fromB64(p[1]));
      }).then(function (pt) {
        var b = new Uint8Array(pt);
        if (b[0] === 1) {
          if (b[1] !== no || b[2] === 0) { no = b[1]; got = []; }
          if (b[2] !== got.length) return null;
          got.push(b.subarray(4));
          if (got.length < b[3]) return null;
          var size = got.reduce(function (a, x) { return a + x.length; }, 0), at = 0;
          b = new Uint8Array(size);
          got.forEach(function (x) { b.set(x, at); at += x.length; });
          no = -1; got = [];
        }
        var m = JSON.parse(new TextDecoder().decode(b));
        return m && typeof m.t === 'string' ? m : null;
      }).catch(function () { return null; });
    };
  }
  // One connection to the relay, with its messages in order both ways.
  function wire(relay, k, room, role, on) {
    var s = new WebSocket((relay || RELAY) + '/ws?room=' + room + '&role=' + role), open = opener(k), dead = false;
    var inbound = Promise.resolve(), outbound = Promise.resolve(), w;
    s.onopen = function () { if (!dead) on.open(); };
    s.onmessage = function (e) {
      if (dead) return;
      var raw = String(e.data), m = null;
      // Plain JSON comes from the relay itself; everything else is sealed.
      if (raw.charAt(0) === '{') { try { m = JSON.parse(raw); } catch (err) {} if (m) on.relay(m); return; }
      inbound = inbound.then(function () { return open(raw); }).then(function (msg) { if (msg && !dead) on.message(msg); })
        .catch(function (err) { setTimeout(function () { throw err; }); });
    };
    // What came before the end is read first: it may say why.
    s.onclose = function (e) { inbound = inbound.then(function () { if (!dead) { dead = true; on.close(e.code); } }); };
    w = {
      send: function (msg) {
        outbound = outbound.then(function () {
          return s.readyState === 1 && seal(k, msg).then(function (list) { list.forEach(function (x) { if (s.readyState === 1) s.send(x); }); });
        }).catch(function () {});
      },
      // Closes once what was sent before is out; nothing more is heard from it.
      close: function () { dead = true; outbound.then(function () { try { s.close(1000); } catch (e) {} }); }
    };
    return w;
  }
  function secondsTo(t) { return Math.max(0, Math.ceil((t - Date.now()) / 1000)); }

  // ---------- the TV ----------
  function host(o) {
    var st = { phase: 'off', url: '', seen: false, left: 0, reason: '' };
    var secret = '', key = null, w = null, run = 0, hop = 0, phone = '', heard = 0, until = 0;
    var pairT = 0, idleT = 0, maxT = 0, beatT = 0, lostT = 0, retryT = 0;
    function set(next) { st = Object.assign({}, st, next); o.change(st); }
    function idle() { clearTimeout(idleT); idleT = setTimeout(function () { stop('idle'); }, IDLE_MS); }

    function connect() {
      var me = run, at = hop, opened = false;
      roomOf(secret, at).then(function (room) {
        if (run !== me || hop !== at) return;
        var mine = w = wire(o.relay, key, room, 'terminal', {
          open: function () {
            opened = true;
            if (st.phase !== 'starting') return;
            pairT = setTimeout(function () { stop('code-expired'); }, PAIR_MS);
            maxT = setTimeout(function () { stop('expired'); }, MAX_MS);
            var here = root.location, base = o.base || (/^(localhost|127\.0\.0\.1)$/.test(here.hostname) ? PAGES : here.origin);
            set({ phase: 'waiting', url: base + '/' + o.page + '#s=' + secret + (o.query ? o.query() : '') + (o.relay ? '&relay=' + encodeURIComponent(o.relay) : '') });
          },
          relay: function (m) {
            if (m.t === 'end') stop('expired');
            else if (m.t === 'peer' && !m.on && st.phase === 'connected') lose(Date.now());
          },
          message: hear,
          close: function () {
            if (w !== mine) return;
            w = null;
            if (st.phase === 'connected') lose(Date.now());
            else if (st.phase === 'lost') { if (opened) hop++; retryT = setTimeout(connect, RETRY_MS); }
            else stop('unreachable');
          }
        });
      }).catch(function () { if (run === me) stop('unreachable'); });
    }
    function hear(m) {
      heard = Date.now();
      if (m.t === 'hi') {
        if (!/^[\w-]{16,64}$/.test(m.id || '')) return;
        if (phone && m.id !== phone) { stop('other'); return; } // not the phone that was here: nobody goes on
        var again = !!phone;
        phone = m.id;
        [pairT, lostT, retryT, beatT].forEach(clearTimeout);
        beatT = setInterval(function () { if (Date.now() - heard > SILENT_MS) lose(heard); }, 1000);
        idle();
        w.send({ t: 'hi' });
        set({ phase: 'connected', seen: true, url: '', left: 0 });
        o.joined(again);
      } else if (st.phase !== 'connected') return;
      else if (m.t === 'p') w.send({ t: 'p' });
      else if (m.t === 'bye') stop('ended');
      else { idle(); o.message(m); }
    }
    // The connection is gone since `from`: the next room is open for that phone until its 30 seconds are over.
    function lose(from) {
      clearInterval(beatT);
      clearTimeout(idleT);
      if (w) w.close();
      w = null;
      hop++;
      until = from + BACK_MS;
      if (!secondsTo(until)) { stop('gone'); return; }
      set({ phase: 'lost', left: secondsTo(until) });
      lostT = setInterval(function () {
        var left = secondsTo(until);
        if (!left) stop('gone'); else if (left !== st.left) set({ left: left });
      }, 200);
      connect();
    }
    function start() {
      if (st.phase !== 'off') return;
      var me = ++run;
      hop = 0; phone = '';
      set({ phase: 'starting', url: '', seen: false, left: 0, reason: '' });
      // Old browsers and pages that aren't secure have no crypto: no code, rather than one that can't work.
      if (!subtle || typeof WebSocket === 'undefined') { stop('unavailable'); return; }
      secret = token();
      keyOf(secret).then(function (k) { if (run === me) { key = k; connect(); } }).catch(function () { if (run === me) stop('unreachable'); });
    }
    function stop(reason) {
      if (st.phase === 'off') return;
      run++;
      [pairT, idleT, maxT, beatT, lostT, retryT].forEach(clearTimeout);
      if (w) { if (st.phase === 'connected') w.send({ t: 'end', reason: reason }); w.close(); }
      w = null; key = null;
      set({ phase: 'off', url: '', seen: false, left: 0, reason: reason || 'cancelled' });
    }
    return { state: function () { return st; }, start: start, stop: stop, send: function (m) { if (w && st.phase === 'connected') w.send(m); } };
  }

  // ---------- the phone ----------
  function phone(name) {
    var q = new URLSearchParams(root.location.hash.slice(1)), me = null, o = null;
    var key = null, w = null, phase = 'off', left = 0, heard = 0, until = 0, tries = 0, done = false, tickT = 0, pingT = 0, retryT = 0, helloT = 0;
    try { me = JSON.parse(root.sessionStorage.getItem(name) || 'null'); } catch (e) {}
    if (q.get('s') && !(me && me.s === q.get('s'))) me = { s: q.get('s'), l: q.get('l') || '', c: q.get('c') || '', relay: q.get('relay') || '', id: subtle ? token() : '', hop: 0, at: 0 };
    me = me || { s: '', l: '', c: '', id: '', hop: 0, at: 0 };
    // Keep the secret out of history and anything the page might share. This tab keeps it, for a reload.
    root.history.replaceState(null, '', root.location.pathname);
    function keep() { try { root.sessionStorage.setItem(name, JSON.stringify(me)); } catch (e) {} }
    function set(p, n) { if (p !== phase || n !== left) { phase = p; left = n; o.change(p, n); } }

    // First time: the room of the code. Coming back: the rooms after the last one, wherever the TV already is.
    function connect() {
      clearTimeout(retryT);
      if (done || w) return;
      var at = me.at ? me.hop + 1 + (tries % HOPS) : 0, opened = false;
      var mine = w = {}; // taken, until the connection is there
      roomOf(me.s, at).then(function (room) {
        if (done || w !== mine) return;
        mine = w = wire(me.relay, key, room, 'phone', {
          open: function () {
            opened = true;
            w.send({ t: 'hi', id: me.id });
            helloT = setTimeout(function () { drop(mine); again(RETRY_MS); }, HELLO_MS);
          },
          relay: function () {}, // what the relay says also shows as a closed connection
          message: function (m) {
            heard = Date.now();
            if (m.t === 'hi') {
              var back = !!me.at;
              clearTimeout(helloT);
              clearInterval(tickT);
              tries = 0;
              me.hop = at; me.at = heard; keep();
              clearInterval(pingT);
              pingT = setInterval(beat, PING_MS);
              set('on', 0);
              o.joined(back);
            } else if (m.t === 'end') finish(/^(idle|expired)$/.test(m.reason) ? 'expired' : 'ended');
            else if (phase === 'on' && m.t !== 'p') o.message(m);
          },
          close: function (code) {
            if (w !== mine) return;
            clearTimeout(helloT);
            w = null;
            if (phase === 'on') { lose(Date.now()); return; }
            var refused = !opened || code === 4004 || code === 4009;
            if (!me.at && code === 4004) finish('noRoom');
            else if (!me.at && code === 4009) finish('busy');
            else { if (refused) tries++; again(refused && me.at && tries % HOPS ? 0 : RETRY_MS); }
          }
        });
      });
    }
    function drop(x) { if (w === x) { clearTimeout(helloT); if (w && w.close) w.close(); w = null; } }
    function again(ms) { clearTimeout(retryT); retryT = setTimeout(connect, ms); }
    function beat() {
      if (phase !== 'on') return;
      if (Date.now() - heard > SILENT_MS) { lose(heard); return; }
      me.at = heard; keep();
      w.send({ t: 'p' });
    }
    function lose(from) {
      clearInterval(pingT);
      drop(w);
      tries = 0;
      count(from + BACK_MS, 'lost');
      if (!done) connect();
    }
    function count(t, p) {
      until = t;
      clearInterval(tickT);
      var tick = function () { if (secondsTo(until)) set(p, secondsTo(until)); else finish('gone'); };
      tickT = setInterval(tick, 200);
      tick();
    }
    function finish(kind) {
      if (done) return;
      done = true;
      [tickT, pingT, retryT, helloT].forEach(clearTimeout);
      if (w && w.close) w.close();
      w = null;
      try { root.sessionStorage.removeItem(name); } catch (e) {}
      o.end(kind);
    }
    function wake() {
      if (done || document.visibilityState !== 'visible') return;
      if (phase === 'on') beat(); else if (!w) again(0);
    }
    return {
      l: me.l, c: me.c, of: me.id,
      join: function (opts) {
        o = opts;
        if (!/^[\w-]{20,}$/.test(me.s) || !subtle || !me.id) { finish('bad'); return; }
        keep();
        keyOf(me.s).then(function (k) {
          key = k;
          count(me.at ? me.at + BACK_MS : Date.now() + BACK_MS, me.at ? 'lost' : 'connecting');
          connect();
        }).catch(function () { finish('bad'); });
        document.addEventListener('visibilitychange', wake);
        root.addEventListener('online', wake);
        root.addEventListener('offline', function () { if (phase === 'on') lose(Date.now()); });
      },
      send: function (m) { if (phase !== 'on') return false; w.send(m); return true; },
      leave: function () { if (phase === 'on') w.send({ t: 'bye' }); finish('ended'); }
    };
  }

  root.CAREINN_LINK = { host: host, phone: phone };
})(typeof window !== 'undefined' ? window : globalThis);
