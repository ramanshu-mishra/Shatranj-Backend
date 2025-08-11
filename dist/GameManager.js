import Game from "./ChessCore.js";
import { response, messageType } from "./interfaces.js";
export class GameManager {
    waiting = null;
    Games = new Map();
    constructor() {
    }
    check_waiting() {
        return this.waiting;
    }
    init_game(usr) {
        const user = this.check_waiting();
        if (!user) {
            this.addUser(usr);
            return null;
        }
        else {
            let gameid = "";
            while (true) {
                const id = crypto.randomUUID();
                if (!this.Games.has(id)) {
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
    abortGame(gameId) {
        this.Games.delete(gameId);
    }
    addUser(user) {
        this.waiting = user;
    }
    removeUser() {
        this.waiting = null;
    }
    getGame(id) {
        if (this.Games.has(id)) {
            return this.Games.get(id);
        }
        else
            return null;
    }
    addHandler(ws) {
        ws.on("message", (d) => {
            let data;
            let type;
            try {
                data = JSON.parse(d.toString());
                type = data.type;
            }
            catch (e) {
                ws.send(JSON.stringify({ type: messageType.SERVER_INFO, message: "invalid data" }));
                return;
            }
            if (type == "init_game") {
                data.user.webSocket = ws;
                const game = this.init_game(data.user);
                let message = game ? `Initialized game between ${game.getPlayers().player1?.name} && ${game.getPlayers().player2?.name} ` : "finding player";
                if (!game) {
                    ws.send(JSON.stringify({ type: messageType.GAME_INFO, action: "FINDING_OPPONENT" }));
                }
                else {
                    const obj = game.getPlayers();
                    Object.keys(obj).forEach((key) => {
                        if (obj[key]?.webSocket)
                            obj[key]?.webSocket.send(JSON.stringify({ type: messageType.GAME_INFO, action: "GAME_START", player1: game.getPlayers().player1?.name, player2: game.getPlayers().player2?.name, gameId: game.getGameId() }));
                    });
                }
            }
            if (type == "move") {
                if (!data.user.gameId) {
                    ws.send(JSON.stringify({ type: messageType.SERVER_INFO, action: response.INVALID_SESSION }));
                }
                else if (!data.action) {
                    ws.send(JSON.stringify({ type: messageType.SERVER_INFO, action: response.INVALID_MOVE }));
                }
                else if (this.Games.has(data.user.gameId)) {
                    const game = this.Games.get(data.user.gameId);
                    const turn = game?.chess?.turn();
                    if (!((turn == 'w' && data.user == game?.getPlayers().player1) || (turn == 'b' && data.user == game?.getPlayers().player2))) {
                        ws.send(JSON.stringify({ type: messageType.SERVER_INFO, action: response.INVALID_MOVE }));
                        return;
                    }
                    try {
                        const response = game?.chess?.move(data.action);
                        ws.send(JSON.stringify({ type: messageType.GAME_INFO, action: "moved", response: response }));
                    }
                    catch {
                        ws.send(JSON.stringify({ type: messageType.GAME_INFO, response: response.INVALID_MOVE }));
                    }
                }
                else {
                    ws.send(JSON.stringify({ type: messageType.GAME_INFO, response: response.INVALID_SESSION }));
                }
            }
            if (type == "draw_request") {
                if (!data.user.gameId) {
                    ws.send(JSON.stringify({ type: messageType.SERVER_INFO, action: response.INVALID_SESSION }));
                }
            }
            if (type == "abort") {
                if (!data.user.gameId) {
                    ws.send(JSON.stringify({ type: messageType.SERVER_INFO, action: response.INVALID_SESSION }));
                }
            }
        });
    }
}
