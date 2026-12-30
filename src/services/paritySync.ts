import { connectSocket, getSocket } from "./socket";

let subscribers = 0;

// Coalesce bursts and finish in-flight snapshots before requesting another.
export function watchParity(load: () => Promise<void>, interval: number, enabled: boolean, queueOnly = false) {
  const socket = getSocket();
  let stopped = false;
  let running = false;
  let dirty = false;
  let timer: ReturnType<typeof setTimeout>;

  async function refresh() {
    if (stopped) return;
    running = true;
    dirty = false;
    try { await load(); }
    finally {
      running = false;
      if (!stopped) timer = setTimeout(refresh, dirty ? 500 : interval);
    }
  }
  function changed(kind: "bets" | "control" | "settlement") {
    if (dirty || (queueOnly && kind === "bets")) return;
    dirty = true;
    if (!running) {
      clearTimeout(timer);
      timer = setTimeout(refresh, kind === "bets" ? 500 : 50);
    }
  }
  function join() {
    socket.emit("parity:join");
    changed("control");
  }
  if (enabled) {
    subscribers++;
    socket.on("connect", join);
    socket.on("parity:changed", changed);
    if (socket.connected) socket.emit("parity:join");
    else connectSocket();
  }
  void refresh();
  return () => {
    stopped = true;
    clearTimeout(timer);
    if (!enabled) return;
    socket.off("connect", join);
    socket.off("parity:changed", changed);
    if (--subscribers === 0 && socket.connected) socket.emit("parity:leave");
  };
}
