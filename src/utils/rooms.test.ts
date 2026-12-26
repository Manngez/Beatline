import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getInitialState } from "../hooks/useGame";
import { hostRoom, joinHost, roomPeerId, type NetworkMessage } from "./rooms";
import { isTicket, relayTicket } from "./roomRelay";

class Direct extends EventEmitter {
  send = vi.fn<(msg: NetworkMessage) => void>();
  close = vi.fn(() => this.emit("close"));
}

const peers: FakePeer[] = [];
class FakePeer extends EventEmitter {
  direct = new Direct();
  connect = vi.fn(() => this.direct);
  destroy = vi.fn();
  reconnect = vi.fn();
  constructor(public id: string) { super(); peers.push(this); }
}
vi.mock("peerjs", () => ({ get default() { return FakePeer; } }));

const host = { id: "host", name: "Anna", ready: true, isHost: true, connected: true };
const guest = { ...host, id: "guest-1", name: "Leo", isHost: false, ready: false };
const join = { type: "JOIN", name: guest.name, playerId: guest.id };
function events() {
  return {
    onError: vi.fn(), onOpen: vi.fn(), onLobby: vi.fn(), onProgress: vi.fn(),
    onState: vi.fn(), onAudio: vi.fn(), onAction: vi.fn(), state: getInitialState,
  };
}
beforeEach(() => {
  vi.useFakeTimers();
  peers.length = 0;
});
afterEach(() => { vi.useRealTimers(); });

describe("room connections", () => {
  it("uses the same ID for matching codes including Swedish input", () => {
    expect(roomPeerId("  TEST  106 ")).toBe("beatline-dGVzdCAxMDY");
    expect(roomPeerId("ÅÄÖ")).toEqual(roomPeerId("a\u030aäö"));
    expect(roomPeerId("✨🪩")).toMatch(/^[a-z0-9]+(?:[ _-][a-z0-9]+)*$/i);
  });

  it("requires a confirmed place, ignores the old host's initial lobby, and cancels all timeouts", () => {
    const e = events();
    const stop = joinHost("123", guest.id, guest.name, e);
    const peer = peers[0], link = peer.direct;
    peer.emit("open");
    link.emit("open");
    expect(link.send).toHaveBeenCalledWith(join);
    link.emit("data", { type: "STATE", state: getInitialState() });
    link.emit("data", { type: "LOBBY", players: [host] });
    expect(e.onOpen).not.toHaveBeenCalled();
    link.emit("data", { type: "LOBBY", players: [host, guest] });
    expect(e.onOpen).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(60000);
    expect(e.onError).not.toHaveBeenCalled();
    expect(peers).toHaveLength(1);
    stop();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("retries a silent connection once, ignores late events and reports a useful error", () => {
    const e = events();
    const stop = joinHost("123", guest.id, guest.name, e);
    peers[0].emit("open");
    vi.advanceTimersByTime(11500);
    expect(peers).toHaveLength(2);
    expect(peers[0].id).not.toBe(peers[1].id);
    peers[0].direct.emit("open");
    expect(peers[0].direct.send).not.toHaveBeenCalled();
    peers[1].emit("open");
    peers[1].direct.emit("open");
    vi.advanceTimersByTime(60000);
    expect(e.onOpen).not.toHaveBeenCalled();
    expect(e.onError).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("spelledaren"));
    expect(peers).toHaveLength(2);
    stop();
  });

  it("does not restart a cancelled join or retry a missing room", () => {
    const e = events();
    const stop = joinHost("123", guest.id, guest.name, e);
    vi.advanceTimersByTime(11000);
    stop();
    vi.advanceTimersByTime(5000);
    expect(peers).toHaveLength(1);
    joinHost("123", guest.id, guest.name, e);
    peers[1].emit("error", { type: "peer-unavailable" });
    vi.advanceTimersByTime(30000);
    expect(e.onError).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("hittades inte"));
    expect(peers).toHaveLength(2);
  });

  it("keeps a single place when a guest retries and handles a brief host disconnect", () => {
    const e = events();
    const server = hostRoom("123", [host], e);
    const peer = peers[0];
    peer.emit("open");
    const a = new Direct(), b = new Direct();
    for (const link of [a, b]) {
      peer.emit("connection", link);
      link.emit("open");
      expect(link.send).not.toHaveBeenCalled();
      link.emit("data", join);
    }
    expect(a.close).toHaveBeenCalled();
    a.emit("close");
    expect(e.onLobby).toHaveBeenLastCalledWith([host, guest]);
    peer.emit("disconnected");
    vi.advanceTimersByTime(1000);
    expect(peer.reconnect).toHaveBeenCalledOnce();
    peer.emit("open");
    expect(b.close).not.toHaveBeenCalled();
    b.emit("close");
    expect(e.onLobby).toHaveBeenLastCalledWith([host]);
    server.stop();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("rejects extra guests and host IDs without sending any state", () => {
    const e = events();
    const full = [host, ...Array.from({ length: 5 }, (_, i) => ({ ...guest, id: "guest-n" + i }))];
    const server = hostRoom("123", full, e);
    peers[0].emit("open");
    for (const [playerId, reason] of [[guest.id, "full"], ["host", "invalid"]]) {
      const link = new Direct();
      peers[0].emit("connection", link);
      link.emit("data", { ...join, playerId });
      server.publish(getInitialState());
      expect(link.send).toHaveBeenCalledExactlyOnceWith({ type: "DENIED", reason });
    }
    expect(e.onLobby).not.toHaveBeenCalled();
    server.stop();
  });

  it("accepts only well-formed independent relay tickets", () => {
    const a = relayTicket(), b = relayTicket();
    expect(isTicket(a)).toBe(true);
    expect(a?.channel).not.toEqual(b?.channel);
    expect(a?.key).not.toEqual(b?.key);
    expect(isTicket({ ...a, channel: "../other" })).toBe(false);
    expect(isTicket({ ...a, key: "" })).toBe(false);
  });
});
