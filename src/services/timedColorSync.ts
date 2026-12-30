import { connectSocket, getSocket } from "./socket";

export type TimedColorGame = "PARITY" | "SAPRE";

export interface TimedPublishedResultEvent {
  game: TimedColorGame;
  roundId: string;
  resultNumber: number;
  resultColor: string;
  settledAt: string;
}

export interface TimedFeedOrderEvent {
  id: string;
  game: TimedColorGame;
  roundId: string;
  user: string;
  isMe: false;
  amount: number;
  color: string | null;
  number: number | null;
  status: string;
  createdAt: string;
}

const subscribersByGame: Record<TimedColorGame, number> = {
  PARITY: 0,
  SAPRE: 0,
};

/**
 * Subscribe to real-time updates for PARITY or SAPRE over the shared Socket.IO client.
 * Coalesces rapid bursts and guarantees in-flight snapshots finish before the next runs.
 */
export function watchTimedColor(
  game: TimedColorGame,
  load: () => Promise<void>,
  interval: number,
  options?: {
    queueOnly?: boolean;
    onResult?: (event: TimedPublishedResultEvent) => void;
    onOrder?: (event: TimedFeedOrderEvent) => void;
  }
) {
  const socket = getSocket();
  const queueOnly = options?.queueOnly ?? false;
  const onResult = options?.onResult;
  const onOrder = options?.onOrder;
  let stopped = false;
  let running = false;
  let dirty = false;
  let timer: ReturnType<typeof setTimeout>;

  async function refresh() {
    if (stopped) return;
    running = true;
    dirty = false;
    try {
      await load();
    } finally {
      running = false;
      if (!stopped) {
        timer = setTimeout(refresh, dirty ? 400 : interval);
      }
    }
  }

  function scheduleRefresh(delayMs: number) {
    if (dirty) return;
    dirty = true;
    if (!running) {
      clearTimeout(timer);
      timer = setTimeout(refresh, delayMs);
    }
  }

  function handleChanged(payload: {
    game: TimedColorGame;
    kind: "bets" | "control" | "settlement";
  }) {
    if (payload.game !== game) return;
    if (queueOnly && payload.kind === "bets") return;
    scheduleRefresh(payload.kind === "bets" ? 400 : 50);
  }

  function handleQueueUpdated(payload: { game: TimedColorGame }) {
    if (payload.game !== game) return;
    scheduleRefresh(50);
  }

  function handleResult(payload: TimedPublishedResultEvent) {
    if (payload.game !== game) return;
    onResult?.(payload);
    scheduleRefresh(50);
  }

  function handleOrder(payload: TimedFeedOrderEvent) {
    if (payload.game !== game) return;
    onOrder?.(payload);
  }

  function handleConnect() {
    socket.emit("timed:join", game);
    scheduleRefresh(50);
  }

  subscribersByGame[game] += 1;
  socket.on("connect", handleConnect);
  socket.on("timed:changed", handleChanged);
  socket.on("timed:queueUpdated", handleQueueUpdated);
  socket.on("timed:result", handleResult);
  socket.on("timed:order", handleOrder);
  if (socket.connected) {
    socket.emit("timed:join", game);
  } else {
    connectSocket();
  }

  void refresh();

  return () => {
    stopped = true;
    clearTimeout(timer);
    socket.off("connect", handleConnect);
    socket.off("timed:changed", handleChanged);
    socket.off("timed:queueUpdated", handleQueueUpdated);
    socket.off("timed:result", handleResult);
    socket.off("timed:order", handleOrder);
    subscribersByGame[game] = Math.max(0, subscribersByGame[game] - 1);
    if (subscribersByGame[game] === 0 && socket.connected) {
      socket.emit("timed:leave", game);
    }
  };
}
