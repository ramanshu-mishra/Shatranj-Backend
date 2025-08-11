import type WebSocket from "ws"
export interface User{
    username: string,
    userId: string,
    name:string,
    rating:string,
    Authtoken: string,
    webSocket?: WebSocket,
    gameId?: string
}

export enum abortType {TIMEUP = "TIMEUP", DRAW = "DRAW", CHECKMATE = "CHECKMATE", STALEMATE = "STALEMATE"}

export enum messageType {GAME_INFO = "GAME-INFO", SERVER_INFO = "SERVER-INFO" ,SOCKET_INIT = "SOCKET-INIT"}

export enum response {INVALID_SESSION = "INVALID-SESSION", INVALID_MOVE = "INVALID-MOVE"}