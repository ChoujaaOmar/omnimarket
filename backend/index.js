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
// require("dotenv").config();
const http = require("http");
const { WebSocketServer } = require("ws");

const server = http.createServer(app);
const wss = new WebSocketServer({ server });
const activeConnections = new Map();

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
    // Keep track of the session ID for this specific socket
    let clientSessionId = null;

    session(req, {}, () => {
        clientSessionId = req.sessionID;
    });

    ws.on("message", (rawData) => {
        try {
            const message = JSON.parse(rawData.toString());
            if (message.type === "IDENTIFY") {
                ws.username = message.username;
                console.log(`Socket verified for user: ${message.username}`);
            }
        } catch (e) {
            console.error("Error parsing socket message:", e);
        }
    });

    // 🚨 COLD CLOSE TRIGGER
    ws.on("close", () => {
        if (!clientSessionId || !ws.username) {
            console.log(
                "Tab closed, but no session ID or username was linked.",
            );
            return;
        }

        // 🔍 1. Manually fetch the FRESH, live session data right now
        req.sessionStore.get(clientSessionId, async (err, currentSession) => {
            if (err || !currentSession) {
                console.error(
                    "Could not fetch the latest session data on close:",
                    err,
                );
                return;
            }

            // Get the live cart state
            const freshCart = currentSession.cart || [];
            console.log(
                `🔴 User ${ws.username} closed tab. Latest cart data retrieved:`,
                freshCart,
            );

            try {
                // 💾 2. Save the fresh cart to your User collection
                const result = await User.findOneAndUpdate(
                    { username: ws.username },
                    { $set: { cart: freshCart } },
                    { returnDocument: "after" }, // 👈 Swapped { new: true } with this to fix the warning
                );
                console.log(
                    "MongoDB User document updated successfully:",
                    result ? "User Updated" : "User Not Found",
                );
            } catch (mongoErr) {
                console.error("Error updating user cart in MongoDB:", mongoErr);
            }

            // 🧼 3. Wipe the session from the session store database
            req.sessionStore.destroy(clientSessionId, (destroyErr) => {
                if (destroyErr) {
                    console.error(
                        "Error destroying session from store:",
                        destroyErr,
                    );
                    return;
                }
                console.log("Session safely destroyed and cleared.");
            });
        });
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
        console.log("from the login:  ");
        const user = await User.findOne({ username }).exec();
        req.session.token = jwt.token(
            user.id,
            user.username,
            user.role,
            user.email,
            user.id,
        );

        req.session.cart = user.cart;
        console.log("api/login session:  ", req.session);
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
    console.log(
        "from saveInfoMongo fn: result ::::",
        result,
        "usernmae : ",
        username,
    );
    console.log("api/lougoout:  req.sesison: :: ", req.session);
    res.json({ message: "done logout it" });
});
app.get("/api/products", validating, async (req, res) => {
    // const { u: username } = req.query;
    const results = await postgres.query("SELECT * FROM products");

    console.log("api/products: req.session:   ", req.session);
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
        console.log("api/card.add:  ", req.session);
    } else if (act === "remove") {
        console.log("remove route");
        // console.log("before", carts);
        cart = cart.filter((id) => id !== productId);
        // console.log(cart);
    }
    req.session.cart = cart;
    // console.log(req.session.cart);
    res.json({
        message: `${act.toUpperCase()}`,
        data: { cart: req.session.cart },
    });
});

app.use((err, req, res, next) => {
    console.log("this is the error handler", err);
    console.log(err.message);
    res.json({ message: err.message, data: null });
});

// app.listen(PORT, () => {
//     console.log(`Server is running on port ${PORT}`);
// });

// 3. Handle WebSocket connections
// wss.on('connection', (ws) => {
//     console.log('React frontend connected via WebSocket!');

//     // Handle incoming messages from React
//     ws.on('message', (rawData) => {
//         // Data comes in as a buffer, parse it to a string or JSON object
//         const message = rawData.toString();
//         console.log(`Received from frontend: ${message}`);

//         // Example: Send a confirmation back to the client
//         ws.send(JSON.stringify({ type: "ACK", data: "Message received!" }));
//     });

//     ws.on('close', () => {
//         console.log('React frontend disconnected.');
//     });
// });

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`WebSocket Server listening on ws://localhost:${PORT}`);
});
