const express = require("express");
const cors = require("cors");
const { User, session } = require("../databases/mongo");
const router = express.Router();
const passport = require("../authentication/passport");
const postgres = require("../databases/pg");
const jwt = require("../authentication/jwt");
const { validating } = require("../utils/middlewares");

router.use(
    cors({
        origin: function (origin, callback) {
            callback(null, true);
        },
        credentials: true,
    }),
);
router.use(express.json());
router.use(express.urlencoded({ extended: true }));
router.use(session);

router.post("/api/register", async (req, res) => {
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
                data: {
                    user: {
                        email: user.email,
                        username: user.username,
                        role: user.role,
                    },
                    cart: []
                },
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
router.post(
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

router.get("/api/error", (req, res) => {
    res.json({ message: "the user isn't valide", data: { user: null , cart: []} });
});

router.post("/api/logout", async (req, res) => {
    const { username } = req.body;
    const cart = req.session.cart;
    const result = await User.findOneAndUpdate(
        { username },
        { $set: { cart: cart } },
    );

    req.session.destroy();

    res.json({ message: "done logout it" });
});
router.get("/api/products", validating, async (req, res) => {
    const results = await postgres.query("SELECT * FROM products");

    res.json({
        message: "done",
        data: {
            cart: req.session.cart,
            products: results.rows,
        },
    });
});
router.post("/api/cart/:act", validating, async (req, res) => {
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

router.use((err, req, res, next) => {
    console.log("this is the error handler", err);
    res.json({ message: err.message, data: null });
});

module.exports = router;
