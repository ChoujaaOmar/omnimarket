const websocket = ()=>{
    let clientSessionId = null;
    
        session(req, {}, () => {
            clientSessionId = req.sessionID;
        });
    
        ws.on("message", (rawData) => {
            try {
                const message = JSON.parse(rawData.toString());
                if (message.type === "IDENTIFY") {
                    ws.username = message.username;
                }
            } catch (e) {
                console.error("Error parsing socket message:", e);
            }
        });
    
    
        ws.on("close", () => {
            if (!clientSessionId || !ws.username) {
                return;
            }
    
          
            req.sessionStore.get(clientSessionId, async (err, currentSession) => {
                if (err || !currentSession) {
                    console.error(
                        "Could not fetch the latest session data on close:",
                        err,
                    );
                    return;
                }
    
                const freshCart = currentSession.cart || [];
    
                try {
                    const result = await User.findOneAndUpdate(
                        { username: ws.username },
                        { $set: { cart: freshCart } },
                        { returnDocument: "after" }, 
                    );
                } catch (mongoErr) {
                    console.error("Error updating user cart in MongoDB:", mongoErr);
                }
    
                req.sessionStore.destroy(clientSessionId, (destroyErr) => {
                    if (destroyErr) {
                        console.error(
                            "Error destroying session from store:",
                            destroyErr,
                        );
                        return;
                    }
                });
            });
        });
}