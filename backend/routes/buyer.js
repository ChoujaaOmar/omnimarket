const express = require("express");
const cors = require("cors");
const { User, session } = require("../databases/mongo");
const router = express.Router();
const passport = require("../authentication/passport");
const postgres = require("../databases/pg");
const jwt = require("../authentication/jwt");
// const { validating } = require("../utils/middlewares");
// const imgUrls = require("../assets/imageFetch");
// const fs = require("fs");
// const { hashFunc, compareFun } = require("../utils/hashFunc");
// const { json } = require("body-parser");
// const { upload, deleteImage } = require("../utils/multer");

// router.use(express.json());
// router.use(express.urlencoded({ extended: true }));
// router.use(session);

router.post("/register", async (req, res) => {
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
                    cart: [],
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
    "/login",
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
        const countResult = await postgres.query(
            "SELECT * FROM products WHERE amount_available > 0",
        );

        const ca = countResult.rows.map((r) => r.id);
        const car = user.cart.filter((c) => ca.includes(c));
        const re = await User.findOneAndUpdate(
            { username },
            { $set: { cart: car } },
        );
        req.session.cart = car;
        await res.json({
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

module.exports = router;
