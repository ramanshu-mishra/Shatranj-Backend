Backend service for an online chess platform with:
- **JWT Authentication** for secure user sessions
- **Redis Queues** for async move processing & game state updates
- **WebSockets** for real-time move broadcasting and consistency
- **PostgressDB** for persistent storage of users & games

## Architecture
1. **Client** → connects via WebSocket + REST
2. **API Layer** → handles auth, provides suer access to the game object
3. **Message Validation** → message-type and payload validation. 
4. **Redis Queues** → for sending move history to the db along timeStamps
5. **Workers** → validate moves, update state, enforce rules
6. **PoatgressDB** → historical data & user accounts

**NOTE**: The architecture is not fully implemented, queues still need to be implemented, there would be a seperate server for client authentication and the same token/cokie will be used for authentication in 
websockets. Right now there is no jwt authentication implemented since there is no authentication server/ moreever we I can do authentication using NexAuth as well and use the same cokie for user validation on in game.
