export const ENV = {
  API_URL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000",
  SOCKET_URL: process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:5000",
  PLACE_BET_PATH: process.env.NEXT_PUBLIC_PLACE_BET_PATH ?? "/api/bets/place",
};

export const env = {
  apiBaseUrl: ENV.API_URL,
  socketUrl: ENV.SOCKET_URL,
};
