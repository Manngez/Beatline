import type { DataConnection } from "peerjs";
import { isTicket, openRelay } from "./roomRelay";

type Transport = "direct" | "relay";

// A guest chooses one path. The host replies on the path that delivered JOIN.
// A late ICE success must never create a second player or duplicate a move.
export class RoomLink {
  private selected?: Transport;
  private relay?: ReturnType<typeof openRelay>;
  private closed = false;
  private directFailed = false;
  private relayStarted = false;
  private readonly delay: ReturnType<typeof setTimeout>;
  private readonly expiry: ReturnType<typeof setTimeout>;
  onOpen?: () => void;
  onRelay?: () => void;
  onData?: (raw: unknown) => void;
  onClose?: () => void;

  constructor(private direct: DataConnection, private side: "host" | "guest") {
    this.delay = setTimeout(() => this.tryRelay(), 3500);
    this.expiry = setTimeout(() => this.close(), 15000);
    direct.on("open", () => this.ready("direct"));
    direct.on("data", data => this.receive("direct", data));
    const failed = () => {
      if (this.closed || this.selected === "relay" || this.directFailed) return;
      this.directFailed = true;
      if (this.selected === "direct") this.close();
      else this.tryRelay();
    };
    direct.on("close", failed);
    direct.on("error", failed);
  }

  private tryRelay() {
    if (this.closed || this.selected || this.relayStarted) return;
    this.relayStarted = true;
    const ticket = this.direct.metadata?.beatline;
    if (!isTicket(ticket) || !globalThis.crypto?.subtle) return;
    this.onRelay?.();
    try {
      this.relay = openRelay(ticket, this.side, {
        ready: () => this.ready("relay"),
        data: raw => this.receive("relay", raw),
        end: () => {
          if (this.selected === "relay" || (!this.selected && this.directFailed)) this.close();
        },
      });
    } catch { /* Direct negotiation may still succeed. */ }
  }

  private ready(path: Transport) {
    if (this.closed || this.selected || this.side !== "guest") return;
    this.select(path);
    this.onOpen?.();
  }

  private select(path: Transport) {
    this.selected = path;
    clearTimeout(this.delay);
    if (path === "direct") this.relay?.close();
    else this.direct.close();
  }

  private receive(path: Transport, data: unknown) {
    if (this.closed) return;
    if (!this.selected && this.side === "host") this.select(path);
    if (this.selected === path) this.onData?.(data);
  }

  get open() { return !this.closed && !!this.selected; }
  get relayed() { return this.selected === "relay"; }

  confirm() { clearTimeout(this.expiry); }

  send(message: unknown) {
    if (!this.open) return;
    if (this.relayed) this.relay?.send(message);
    else this.direct.send(message);
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    clearTimeout(this.delay);
    clearTimeout(this.expiry);
    this.relay?.close();
    this.direct.close();
    this.onClose?.();
  }
}
