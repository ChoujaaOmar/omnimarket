const express = require("express");
const cors = require("cors");
const app = express();
const { User, session } = require("./databases/mongo");
const PORT = process.env.PORT || 3000;
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const jwt = require("./authentication/jwt");
const postgres = require("./databases/pg");
const axios = require("axios");
const http = require("http");
const { WebSocketServer } = require("ws");

const server = http.createServer(app);
const wss = new WebSocketServer({ server });
// const activeConnections = new Map();
const pendingDestructions = new Map();

app.use(
    cors({
        origin: function (origin, callback) {
            callback(null, true);
        },
        credentials: true,
    }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session);
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

const validating = (req, res, next) => {
    const verify = jwt.verify(req.session.token);
    if (verify.isValide) {
        req.decoded = verify.result;
        return next();
    }
    const err = new Error(verify.message);
    next(err);
};

wss.on("connection", (ws, req) => {
    let clientSessionId = null;

    session(req, {}, () => {
        clientSessionId = req.sessionID;

        if (clientSessionId && pendingDestructions.has(clientSessionId)) {
            console.log(
                `✨ User refreshed page. Canceling session destruction for: ${clientSessionId}`,
            );
            clearTimeout(pendingDestructions.get(clientSessionId));
            pendingDestructions.delete(clientSessionId);
        }
    });

    ws.on("message", (rawData) => {
        try {
            const message = JSON.parse(rawData.toString());
            if (message.type === "IDENTIFY") {
                ws.username = message.username;
                console.log(`Socket active and verified for: ${ws.username}`);
            }
        } catch (e) {
            console.error("Error parsing socket message:", e);
        }
    });

   
    ws.on("close", () => {
    
        const usernameToCleanup = ws.username;

        if (!clientSessionId || !usernameToCleanup) {
            return;
        }

        console.log(
            `⏳ Connection lost for ${usernameToCleanup}. Waiting 3 seconds to confirm if it's a tab close...`,
        );

        // Start a 3-second countdown timer
        const timer = setTimeout(() => {
            console.log(
                `🔴 Timer expired. User ${usernameToCleanup} actually closed the tab. Executing DB write...`,
            );

            req.sessionStore.get(
                clientSessionId,
                async (err, currentSession) => {
                    if (err || !currentSession) {
                        console.error(
                            "Could not fetch the latest session data on close:",
                            err,
                        );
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
                        console.log(
                            `💾 Saved fresh cart items for ${usernameToCleanup} to MongoDB.`,
                        );
                    } catch (mongoErr) {
                        console.error(
                            "Error updating user cart in MongoDB:",
                            mongoErr,
                        );
                    }

                    // Destroy the session profile from the DB store
                    req.sessionStore.destroy(clientSessionId, (destroyErr) => {
                        if (destroyErr) {
                            console.error(
                                "Error destroying session from store:",
                                destroyErr,
                            );
                        } else {
                            console.log(
                                `🧼 Session ${clientSessionId} permanently deleted.`,
                            );
                        }
                    });
                },
            );

            // Clean up the timer registry record
            pendingDestructions.delete(clientSessionId);
        }, 3000); // 3000ms delay gives plenty of time for a standard page refresh reload

        // Track this specific timer by the session ID string key
        pendingDestructions.set(clientSessionId, timer);
    });
});
app.post("/api/register", async (req, res) => {
    const { password, email, username } = req.body;
    let user = {};
    try {
        const users = await User.find({
            $or: [{ username: username }, { email: email }],
        });
        if (users.length === 0) {
            const newUser = new User({ username, email });
            user = await User.register(newUser, password);
            req.session.cart = [];
            req.session.token = jwt.token(
                user.id,
                user.username,
                user.role,
                user.email,
                user.id,
            );
            return res.json({
                message: "Registered successfully",
                data: { user: user || "user not" },
            });
        } else if (users.length > 1) {
            return res.json({
                message: "the username and the email already exist",
            });
        }
        const takenField = users[0].email === email ? "email" : "username";
        return res.json({ message: `the ${takenField} exist` });
    } catch (err) {
        return res.json({ message: "error " + err.message });
    }
});
app.post(
    "/api/login",
    passport.authenticate("local", {
        failureRedirect: "/api/error",
        session: false,
    }),
    async (req, res) => {
        const { username } = req.body;
        const user = await User.findOne({ username }).exec();
        req.session.token = jwt.token(
            user.id,
            user.username,
            user.role,
            user.email,
            user.id,
        );

        req.session.cart = user.cart;
        res.json({
            message: "seccussfully login!",
            data: {
                user: {
                    email: user.email,
                    username: user.username,
                    role: user.role,
                },
                cart: req.session.cart,
            },
        });
    },
);

app.get("/api/error", (req, res) => {
    res.json({ message: "the user isn't valide", data: { user: null } });
});

app.post("/api/logout", async (req, res) => {
    const { username } = req.body;
    const cart = req.session.cart;
    const result = await User.findOneAndUpdate(
        { username },
        { $set: { cart: cart } },
    );

    req.session.destroy();

    res.json({ message: "done logout it" });
});
app.get("/api/products", validating, async (req, res) => {
    const results = await postgres.query("SELECT * FROM products");

    res.json({
        message: "done",
        data: {
            cart: req.session.cart,
            products: results.rows,
        },
    });
});
app.post("/api/cart/:act", validating, async (req, res) => {
    const { act } = req.params;
    const { productId, username } = req.body;
    let cart = req.session.cart || [];

    if (act === "add") {
        if (!cart.includes(productId)) cart.push(productId);
    } else if (act === "remove") {
        cart = cart.filter((id) => id !== productId);
    }
    req.session.cart = cart;
    res.json({
        message: `${act.toUpperCase()}`,
        data: { cart: req.session.cart },
    });
});

app.use((err, req, res, next) => {
    console.log("this is the error handler", err);
    res.json({ message: err.message, data: null });
});

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`WebSocket Server listening on ws://localhost:${PORT}`);
});
