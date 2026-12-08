/**
 * Remote control link (proof of concept) — lets the CareInn admin portal see this
 * terminal live and send it commands, over Supabase Realtime.
 *
 * Speaks the Realtime WebSocket protocol directly (no extra dependency):
 *   channel  "careinn-devices:<site>"
 *   presence → { serial, app, version, volume, brightness, ip, mode, at }   (admin: Online / Last seen)
 *   broadcast "command" (admin → device)  { id, serial, type, params }
 *   broadcast "result"  (device → admin)  { id, serial, ok, data?, error? }
 * Matches dashboard/src/admin/lib/deviceLink.ts.
 *
 * Off unless VITE_POC_SUPABASE_URL and VITE_POC_SUPABASE_ANON_KEY are set at build time.
 * Site defaults to "org-demo" (VITE_POC_SITE). Demo devices only.
 */
import { brightness, getDeviceInfo, getNativeAppVersion, isAndroidApp, remote, UI_VERSION, volume } from "../utils/androidBridge";

const URL_ = import.meta.env.VITE_POC_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_POC_SUPABASE_ANON_KEY as string | undefined;
const SITE = (import.meta.env.VITE_POC_SITE as string | undefined) || "org-demo";

/** Bridge uses 0..1; the admin portal uses percent. */
const pct = (x: number) => Math.round(x * 100);

type Cmd = { id: string; serial: string; type: string; params?: { value?: number } };

/** Serial: the real device serial on Android; in a browser, ?serial=… or a stored test id. */
function deviceSerial(): string {
  const real = getDeviceInfo()?.serial;
  if (real) return real;
  const q = new URLSearchParams(location.search).get("serial");
  if (q) localStorage.setItem("careinn-remote-serial", q);
  return q || localStorage.getItem("careinn-remote-serial") || "BROWSER-TEST";
}

/** Fallback "screenshot" when the APK can't capture: a status card of this terminal. */
function statusCard(serial: string): string {
  const c = document.createElement("canvas");
  c.width = 640; c.height = 360;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0b1630"; g.fillRect(0, 0, 640, 360);
  g.fillStyle = "#fff"; g.font = "bold 26px sans-serif"; g.fillText("CareInn bedside", 24, 48);
  g.font = "18px sans-serif";
  [
    `Serial ${serial}`,
    `UI ${UI_VERSION} · App ${getNativeAppVersion() ?? "browser"}`,
    `Volume ${pct(volume.get())}% · Brightness ${pct(brightness.get())}%`,
    `Page ${location.pathname}`,
    "Live screen capture needs a newer APK (captureScreen).",
  ].forEach((t, i) => g.fillText(t, 24, 100 + i * 34));
  g.fillText(new Date().toLocaleString(), 24, 336);
  return c.toDataURL("image/jpeg", 0.75);
}

export function startRemoteLink(): void {
  if (!URL_ || !KEY) return;
  const serial = deviceSerial();
  const topic = `realtime:careinn-devices:${SITE}`;
  let ws: WebSocket | null = null;
  let ref = 0;
  let joinRef = "";
  let timers: number[] = [];

  const push = (event: string, payload: unknown, t = topic) =>
    ws?.readyState === WebSocket.OPEN && ws.send(JSON.stringify({ topic: t, event, payload, ref: String(++ref), join_ref: joinRef }));

  const state = () => {
    const info = getDeviceInfo();
    return {
      serial, app: isAndroidApp() ? "com.careinn.bedside" : "browser", version: UI_VERSION,
      volume: pct(volume.get()), brightness: pct(brightness.get()), ip: info?.ipAddress ?? "", mode: "Cloud", at: new Date().toISOString(),
    };
  };
  const track = () => push("presence", { type: "presence", event: "track", payload: state() });
  const reply = (id: string, ok: boolean, extra: { data?: string; error?: string } = {}) =>
    push("broadcast", { type: "broadcast", event: "result", payload: { id, serial, ok, ...extra } });

  const run = (c: Cmd) => {
    const v = Number(c.params?.value);
    switch (c.type) {
      case "set-volume": volume.set(v / 100); return reply(c.id, true);
      case "set-brightness": brightness.set(v / 100); return reply(c.id, true);
      case "screenshot": return reply(c.id, true, { data: remote.captureScreen() ?? statusCard(serial) });
      case "refresh":
      case "restart-app": reply(c.id, true); setTimeout(() => location.reload(), 400); return;
      case "clear-cache": reply(c.id, true); setTimeout(() => remote.clearCache(), 400); return;
      case "reboot": {
        if (!isAndroidApp()) return reply(c.id, false, { error: "Reboot works only on the terminal" });
        reply(c.id, true);
        setTimeout(() => { if (!remote.reboot()) location.reload(); }, 400);
        return;
      }
      default: return reply(c.id, false, { error: `Unknown command ${c.type}` });
    }
  };

  const connect = () => {
    const url = `${URL_.replace(/^http/, "ws")}/realtime/v1/websocket?apikey=${encodeURIComponent(KEY)}&vsn=1.0.0`;
    ws = new WebSocket(url);
    ws.onopen = () => {
      joinRef = String(++ref);
      ws!.send(JSON.stringify({
        topic, event: "phx_join", ref: joinRef, join_ref: joinRef,
        payload: { config: { broadcast: { self: false, ack: false }, presence: { key: serial }, private: false }, access_token: KEY },
      }));
      timers.push(window.setInterval(() => push("heartbeat", {}, "phoenix"), 25_000));
      timers.push(window.setInterval(track, 15_000));
    };
    ws.onmessage = e => {
      let m: { event: string; ref?: string; payload: any } | null = null;
      try { m = JSON.parse(e.data); } catch { return; }
      if (!m) return;
      if (m.event === "phx_reply" && m.ref === joinRef && m.payload?.status === "ok") track(); // joined
      if (m.event === "broadcast" && m.payload?.event === "command") {
        const c = m.payload.payload as Cmd;
        if (c?.serial === serial) { run(c); track(); }
      }
    };
    ws.onclose = () => {
      timers.forEach(clearInterval); timers = [];
      setTimeout(connect, 5_000); // reconnect
    };
  };
  connect();
}
