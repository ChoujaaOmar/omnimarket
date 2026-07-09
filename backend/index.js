const express = require("express");
const PORT = process.env.PORT || 3000;
const http = require("http");
const { WebSocketServer } = require("ws");
const router = require("./routes/appRouter");
const webSocket = require("./utils/websocket");
const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use("/", router);
app.use("/uploads", express.static("uploads"));
wss.on("connection", webSocket);
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`WebSocket Server listening on ws://localhost:${PORT}`);
});
