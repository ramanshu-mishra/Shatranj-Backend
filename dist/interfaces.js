export var abortType;
(function (abortType) {
    abortType["TIMEUP"] = "TIMEUP";
    abortType["DRAW"] = "DRAW";
    abortType["CHECKMATE"] = "CHECKMATE";
    abortType["STALEMATE"] = "STALEMATE";
})(abortType || (abortType = {}));
export var messageType;
(function (messageType) {
    messageType["GAME_INFO"] = "GAME-INFO";
    messageType["SERVER_INFO"] = "SERVER-INFO";
    messageType["SOCKET_INIT"] = "SOCKET-INIT";
})(messageType || (messageType = {}));
export var response;
(function (response) {
    response["INVALID_SESSION"] = "INVALID-SESSION";
    response["INVALID_MOVE"] = "INVALID-MOVE";
})(response || (response = {}));
