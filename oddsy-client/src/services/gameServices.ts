import axios from "axios";
import  type {CreateGameResponse, Move, MovesResponse} from "../types/game";

const api = axios.create({
  baseURL: "https://oddsy.flyasp.net",
});

export async function createGame(): Promise<CreateGameResponse> {
  const response = await api.post<CreateGameResponse>("/game");
  return response.data;
}

export async function playMove(gameId: string, moveId: string) {
    const response = await api.post(
        `/game/${gameId}/move`,
        { moveId }
    );

    return response.data;
}


export async function addMoves(gameId: string): Promise<MovesResponse> {
    const response = await api.post<MovesResponse>(`/game/${gameId}/moves`);
    return response.data;
}

export async function deleteMoves(gameId: string,moveId1: string,moveId2: string): 
Promise<MovesResponse> {
    const response = await api.delete<MovesResponse>(
        `/game/${gameId}/moves/${moveId1}/${moveId2}`
    );
    return response.data;
}
export async function renameMove(gameId: string, moveId: string, name: string): Promise<Move[]> {
    const response = await api.put<Move[]>(
        `/game/${gameId}/moves/${moveId}`,
        JSON.stringify(name),
        { headers: { "Content-Type": "application/json" } }
    );
    return response.data;
}

export async function rearrangeMoves(gameId: string, moveIds: string[]): Promise<Move[]> {
    const response = await api.put<Move[]>(
        `/game/${gameId}/moves`,
        { moveIds }
    );
    return response.data;
}
