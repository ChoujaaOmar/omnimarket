const express = require("express");
const cors = require("cors");
const app = express();
const { User, session } = require("./databases/mongo");
const PORT = process.env.PORT || 3000;
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const jwt = require("./authentication/jwt");
const postgres = require("./databases/pg");
// require("dotenv").config();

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

app.post("/api/register", async (req, res) => {
    const { password, email, username } = req.body;
    req.session.carts = req.session.carts || {};
    let user = {};
    try {
        const users = await User.find({
            $or: [{ username: username }, { email: email }],
        });
        if (users.length === 0) {
            const newUser = new User({ username, email });
            user = await User.register(newUser, password);
            let userCart = username.replaceAll(" ", "");
            req.session.carts = { ...req.session.carts, [userCart]: [] };
            req.session.token = jwt.token(
                user.id,
                user.username,
                user.role,
                user.email,
                user.id,
            );
            console.log("from Regsitering: ", req.session, "register the user :   ", req.user)
            return res.json({ message: "Registered successfully", data: { user: req.user || "user not" } });
        }
        if (users.length > 1) {
            return res.json({
                message: "the username and the email already exist",
                data: {}
            });
        }
        const takenField = users[0].email === email ? "email" : "username";
        return res.json({ message: `the ${takenField} exist`, data: {} });
    } catch (err) {
        return res.json({ message: "error " + err.message});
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
        // console.log("api/login:  ", req.session);
        res.json({
            message: "seccussfully login!",
            data: {
                user: {
                    email: user.email,
                    username: user.username,
                    role: user.role,
                },
            },
        });
    },
);

app.get("/api/error", (req, res) => {
    res.json({ message: "the user isn't valide", user: null });
});

app.post("/api/logout", (req, res) => {
    req.session.token = "";
    // console.log("api/lougoout:  ", req.session);
    res.json({ message: "done logout it" });
});
app.get("/api/products", validating, async (req, res) => {
    const { u: username } = req.query;
    const results = await postgres.query("SELECT * FROM products");

    console.log(
        "api/products:  ",
        req.session.carts[username.replaceAll(" ", "")],
    );
    res.json({
        message: "done",
        data: {
            cart: req.session.carts[username.replaceAll(" ", "")],
            products: results.rows,
        },
    });
});
app.post("/api/cart/:act", validating, async (req, res) => {
    const { act } = req.params;
    const { productId, username } = req.body;
    let carts = req.session.carts || {};
    let cart = carts[username.replaceAll(" ", "")];
    if (act === "add") {
        // console.log("api/card.add:  ", req.session);
        if (!cart.includes(productId)) cart.push(productId);
    } else if (act === "remove") {
        console.log("remove route");
        // console.log("before", carts);
        cart = cart.filter((id) => id !== productId);
        // console.log(cart);
    }
    req.session.carts[username.replaceAll(" ", "")] = cart;
    // console.log(req.session.cart);
    res.json({
        message: `${act.toUpperCase()}`,
        data: { cart: req.session.carts[username.replaceAll(" ", "")] },
    });
});

app.use((err, req, res, next) => {
    console.log("this is the error handler");
    console.log(err.message);
    res.json({ message: err.message, data: null });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
