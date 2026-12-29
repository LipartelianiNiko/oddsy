export type Move = {
  id: string;
  name: string;
};

export type CreateGameResponse = {
  gameId: string;
  moves: Move[];
  hmac: string;
};

export type MoveResponse = {
  winner: string;
  computerMove: Move;
  hmac: string;
  nonce: string;
  key: string;
  nextHmac: string;
};

export type MovesResponse = { moves: Move[]; hmac: string };