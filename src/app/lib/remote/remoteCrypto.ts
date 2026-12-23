/**
 * The pairing secret of a session the Android app runs.
 *
 * It is shown only in the QR code (in the URL fragment, which browsers never
 * send to a server). The app and public/remote.html derive the same from it:
 * a room id the relay uses to put them together, and an AES-GCM key that
 * seals every message. Sessions this page runs itself make theirs in
 * public/phone-link.js.
 */
export function newSecret(): string {
  let s = "";
  for (const b of crypto.getRandomValues(new Uint8Array(32))) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
