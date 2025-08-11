import { WebSocketServer } from "ws";
import { GameManager } from "./GameManager.js";
import dotenv from "dotenv";
import Game from "./ChessCore.js";
import { User } from "./interfaces.js";
import { messageType } from "./interfaces.js";
dotenv.config();
const PORT = process.env.PORT;
const wss = new WebSocketServer({port: Number(PORT)}, ()=>{
    console.log("WebSocket Server running on PORT: "+PORT);
});

export  const gameManager = new GameManager();

wss.on("connection", (ws,req)=>{
    // verify-user using the auth headers which they will get after login on client side from the nextJS backend only then allow to proceeed;
    ws.send(JSON.stringify({type: messageType.SOCKET_INIT, message: "WebSocket Connection Established"}));

    gameManager.addHandler(ws);

    
});


