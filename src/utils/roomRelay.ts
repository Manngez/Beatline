// One random channel and one independent AES key per connection attempt.
// Only the PeerJS offer carries the key. Neither it nor the room code goes
// in the relay URL. Never fall back to plaintext if Web Crypto is unavailable.
type Ticket = { channel: string; key: string };
type Side = "host" | "guest";
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function base64(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function bytes(value: string) {
  return Uint8Array.from(atob(value), c => c.charCodeAt(0));
}

export function relayTicket(): Ticket | undefined {
  if (!globalThis.crypto?.subtle) return;
  const channel = Array.from(crypto.getRandomValues(new Uint8Array(16)),
    b => b.toString(16).padStart(2, "0")).join("");
  return { channel, key: base64(crypto.getRandomValues(new Uint8Array(32))) };
}

export function isTicket(value: unknown): value is Ticket {
  const t = value as Partial<Ticket> | null;
  return typeof t?.channel === "string" && /^[0-9a-f]{32}$/.test(t.channel) &&
    typeof t.key === "string" && /^[a-zA-Z0-9+/]{43}=$/.test(t.key);
}

export function openRelay(ticket: Ticket, side: Side, callbacks: {
  ready: () => void;
  data: (message: unknown) => void;
  end: () => void;
}) {
  const socket = new WebSocket("wss://itty.ws/c/beatline-" + ticket.channel);
  const key = crypto.subtle.importKey("raw", bytes(ticket.key), "AES-GCM", false, ["encrypt", "decrypt"]);
  const other = side === "host" ? "guest" : "host";
  let paired = false;
  let closed = false;
  let sent = 0;
  let received = 0;
  // Serialize crypto operations to preserve WebSocket delivery order.
  let incoming = Promise.resolve();
  let outgoing = Promise.resolve();

  function close() {
    if (closed) return;
    closed = true;
    socket.close();
    callbacks.end();
  }
  socket.onclose = socket.onerror = close;
  void key.catch(close);
  socket.onmessage = event => {
    if (closed) return;
    let packet;
    try { packet = JSON.parse(event.data); } catch { return; }
    if (packet?.type === "join" && packet.total === 2 && !paired) {
      paired = true;
      callbacks.ready();
    }
    if (packet?.type === "error" || (packet?.type === "leave" && paired)) {
      incoming = incoming.then(close);
      return;
    }
    const body = packet?.message;
    if (!paired || typeof body !== "string" || body.length > 100000) return;
    incoming = incoming.then(async () => {
      if (closed) return;
      const frame = bytes(body);
      const plain = await crypto.subtle.decrypt({
        name: "AES-GCM", iv: frame.slice(0, 12),
        additionalData: encoder.encode(other + ":" + received)
      }, await key, frame.slice(12));
      received++;
      if (!closed) callbacks.data(JSON.parse(decoder.decode(plain)));
    }).catch(close);
  };

  function send(message: unknown) {
    outgoing = outgoing.then(async () => {
      if (closed || !paired) return;
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const cipher = await crypto.subtle.encrypt({
        name: "AES-GCM", iv, additionalData: encoder.encode(side + ":" + sent++)
      }, await key, encoder.encode(JSON.stringify(message)));
      const frame = new Uint8Array(iv.length + cipher.byteLength);
      frame.set(iv);
      frame.set(new Uint8Array(cipher), iv.length);
      const body = JSON.stringify(base64(frame));
      if (body.length > 100000) return close();
      if (!closed) socket.send(body);
    }).catch(close);
  }
  return { send, close };
}
