import Game from "./ChessCore.js"
import { response, messageType, User } from "./interfaces.js";
import type WebSocket from "ws";

interface GameManagerInterface{
    check_waiting: ()=>User|null;
    init_game: (usr: User)=>Game|null;
    abortGame: (gameId:string)=>void;
}
export class GameManager implements GameManagerInterface{
    private waiting:User|null = null;
    private Games = new Map<string, Game>();

    constructor(){

    }

    check_waiting(){
        return this.waiting;
    }

    init_game(usr:User){
        const user:User|null = this.check_waiting();
        if(!user){
            this.addUser(usr);
            return null;
        }
        else{
            if(user == usr)return null;
            let gameid = "";
            while(true){
                const id = crypto.randomUUID();
                if(!this.Games.has(id)){
                    gameid = id;
                    break;
                }
            }
            user.gameId = gameid;
            usr.gameId = gameid;
            const game = new Game(user, usr, gameid);

            this.removeUser();
            this.Games.set(gameid, game);
            // game.simulate_game();
            return game;
        }
    }

    abortGame(gameId: string){
        this.Games.delete(gameId);
    }

    private addUser(user:User){
        this.waiting = user;
    }

    private removeUser(){
        this.waiting = null;
    }

    getGame(id:string){
        if(this.Games.has(id)){
            return this.Games.get(id);
        }
        else return null;
    }

    addHandler(ws:WebSocket){
        ws.on("message", (d)=>{
                let data :{type:string, user: User, action?: string}
                let type: string 
                try{
                 data = JSON.parse(d.toString());
                 type = data.type;
                }
                catch(e){
                    ws.send(JSON.stringify({type: messageType.SERVER_INFO, message: "invalid data"}))
                    return;
                }
                
        
                if(type == "init_game"){
                    data.user.webSocket = ws;
                   const game:Game|null =  this.init_game(data.user);
                   let message = game?`Initialized game between ${game.getPlayers().player1?.name} && ${game.getPlayers().player2?.name} `:"finding player"
                   
                   if(!game){
                    ws.send(JSON.stringify({type:messageType.GAME_INFO, action: "FINDING_OPPONENT"}));
                   }
                   else{
                    const obj: {[key: string]: User | null;} = game.getPlayers();
                    Object.keys(obj).forEach((key)=>{
                        if(obj[key]?.webSocket)
                        obj[key]?.webSocket.send(JSON.stringify({type:messageType.GAME_INFO, action: "GAME_START", player1: game.getPlayers().player1?.name, player2: game.getPlayers().player2?.name, gameId: game.getGameId()}));
                    })
                   }
                }
        
                if(type == "move"){
                    if(!data.user.gameId){
                        ws.send(JSON.stringify({type: messageType.SERVER_INFO,action: response.INVALID_SESSION }))
                    }
                    else if(!data.action){
                        ws.send(JSON.stringify({type: messageType.SERVER_INFO,action: response.INVALID_MOVE }));
                    }
                    else if(this.Games.has(data.user.gameId)){
                        const game  = this.Games.get(data.user.gameId);
                        const turn = game?.chess?.turn();
                        if(!((turn == 'w' && data.user == game?.getPlayers().player1) || (turn == 'b' && data.user == game?.getPlayers().player2))){
                            ws.send(JSON.stringify({type: messageType.SERVER_INFO, action: response.INVALID_MOVE }));
                            return;
                        }
                        try{
                        const response = game?.chess?.move(data.action);
                        ws.send(JSON.stringify({type: messageType.GAME_INFO, action: "moved", response: response}));
                        }
                        catch{
                            ws.send(JSON.stringify({type: messageType.GAME_INFO, response: response.INVALID_MOVE }))
                        }
                    }
                    else{
                        ws.send(JSON.stringify({type: messageType.GAME_INFO, response: response.INVALID_SESSION }));
                    }
                    
                }
                
                if(type == "draw_request"){
                    if(!data.user.gameId){
                        ws.send(JSON.stringify({type: messageType.SERVER_INFO,action: response.INVALID_SESSION }))
                    }
                }
        
                if(type == "abort"){
                    if(!data.user.gameId){
                        ws.send(JSON.stringify({type: messageType.SERVER_INFO,action: response.INVALID_SESSION }))
                    }
                }
                
        
        
            })
    }
}