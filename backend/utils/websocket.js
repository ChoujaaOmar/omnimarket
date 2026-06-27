const { User, session } = require("../databases/mongo");
const pendingDestructions = new Map();

const webSocket = (ws, req) => {
    let clientSessionId = null;
    // console.log("websocket : req ");
    session(req, {}, () => {
        clientSessionId = req.sessionID;
        if (clientSessionId && pendingDestructions.has(clientSessionId)) {
            clearTimeout(pendingDestructions.get(clientSessionId));
            pendingDestructions.delete(clientSessionId);
        }
    });

    ws.on("message", (rawData) => {
        try {
            const message = JSON.parse(rawData.toString());
            if (message.type === "IDENTIFY") {
                ws.username = message.username;
                ws.role = message.role || "buyer";
            }
        } catch (e) {
            console.error("Error parsing socket message:", e);
        }
    });

    ws.on("close", () => {
        const usernameToCleanup = ws.username;
        if (!clientSessionId || !usernameToCleanup || !(ws.role === "buyer")) {
            return;
        }

        // Start a 3-second countdown timer
        const timer = setTimeout(() => {
            req.sessionStore.get(
                clientSessionId,
                async (err, currentSession) => {
                    if (err || !currentSession) {
                        pendingDestructions.delete(clientSessionId);
                        return;
                    }

                    const freshCart = currentSession.cart || [];

                    try {
                        const result = await User.findOneAndUpdate(
                            { username: usernameToCleanup },
                            { $set: { cart: freshCart } },
                            { returnDocument: "after" },
                        );
                    } catch (mongoErr) {
                        console.error(
                            "Error updating user cart in MongoDB:",
                            mongoErr,
                        );
                    }

                    req.sessionStore.destroy(clientSessionId);
                },
            );

            pendingDestructions.delete(clientSessionId);
        }, 3000); // 3000ms delay gives plenty of time for a standard page refresh reload

        // Track this specific timer by the session ID string key
        pendingDestructions.set(clientSessionId, timer);
    });
};

module.exports = webSocket;
