import {Chess} from "chess.js"
import { gameManager } from "./server.js";
import { User } from "./interfaces.js"
import { abortType,messageType } from "./interfaces.js";





export default class Game{
    private player1:User|null = null;
    private player2:User|null = null;
    private gameId: string|null = null;
    private moves = 1;
    chess : Chess|null = null;
    private time = 0;
    constructor(player1:User, player2:User, gameId: string){
        this.player1 = player1;
        this.player2 = player2;
        this.gameId = gameId;
        this.chess = new Chess();
        setInterval(()=>{
            this.time++;
            if(this.time == 10*60){
                this.abortGame(abortType.TIMEUP);
            }
        }, 1000);
        
    }
    getPlayers(){
        return {"player1": this.player1, "player2": this.player2};
    }
    abortGame(abortType:abortType){
        if(this.player1?.webSocket && this.player2?.webSocket){
             const obj: {[key: string]: User | null;} = this.getPlayers();
            Object.keys(obj).map((key)=>{
                obj[key]?.webSocket?.send(JSON.stringify({type: messageType.GAME_INFO, message: abortType , action: "ABORT"}));
            });
        }
        gameManager.abortGame(this.gameId ?? "");
    }



    move(move: string) {
        try {
            if(!this.chess) return { success: false, message: "Game not initialized" };
            const result  = this.chess.move(move);
            this.moves++;

            // Notify both players about the move
            const obj: { [key: string]: User | null } = this.getPlayers();
            Object.keys(obj).forEach((key) => {
                obj[key]?.webSocket?.send(
                    JSON.stringify({
                        type: messageType.GAME_INFO,
                        action: "MOVE",
                        move: result,
                        fen: this.chess?.fen(),
                        turn: this.chess?.turn(),
                        check: this.chess?.inCheck(),
                        checkmate: this.chess?.isCheckmate(),
                        stalemate: this.chess?.isStalemate(),
                        draw: this.chess?.isDraw(),
                    })
                );
            });

            // Handle game end conditions
            if (this.chess.isCheckmate()) {
                this.abortGame(abortType.CHECKMATE);
            } else if (this.chess.isStalemate()) {
                this.abortGame(abortType.STALEMATE);
            } else if (this.chess.isDraw()) {
                this.abortGame(abortType.DRAW);
            }

            return { success: true, move: result };
        } catch (e) {
            return { success: false, message: "Error processing move" };
        }
    }


    isCheck(color: string) {
        if (!this.chess) return false;
        // color: 'w' or 'b'
        return this.chess.turn() === color && this.chess.inCheck();
    }

    isStalemate(color: string) {
        if (!this.chess) return false;
        return this.chess.turn() === color && this.chess.isStalemate();
    }

    isDraw() {
        if (!this.chess) return false;
        return this.chess.isDraw();
    }

    isGameInitialized(){
        if(!this.chess)return false;
        return true;
    }
    getGameId(){
        return this.gameId;
    }
}