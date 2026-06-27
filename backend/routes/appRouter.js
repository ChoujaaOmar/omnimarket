const express = require("express");
const cors = require("cors");
const { User, session } = require("../databases/mongo");
const router = express.Router();
const passport = require("../authentication/passport");
const postgres = require("../databases/pg");
const jwt = require("../authentication/jwt");
const { validating } = require("../utils/middlewares");
const imgUrls = require("../assets/imageFetch");

const hashFunc = require("../utils/hashFunc");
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

router.post("/api/buyer/register", async (req, res) => {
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
    "/api/buyer/login",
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
router.post("/api/vendor/register", async (req, res) => {
    const { username, email, password, role } = req.body;

    // console.log("I'm hreeren in the vendor : "  , req.body)

    const hash = await hashFunc(password);
    const results = await postgres.query(
        `
            INSERT INTO vendors (username, email, hash)
            VALUES ($1, $2, $3)
            RETURNING id, username, email;
        `,
        [username, email, hash],
    );

    res.json({
        message: "seccufully registered!",
        data: {
            user: { ...results.rows[0], role: "vendor" },
        },
    });
});
router.get("/api/cart", validating, async (req, res) => {
    const results = await postgres.query("SELECT * FROM products");
    const cart = req.session.cart;
    // const carts = results.rows.;
    const products = results.rows.map((row, index) => {
        return { ...row, img: imgUrls[index % imgUrls.length] };
    });

    const carts = products.filter((r) => cart.includes(r.id));

    res.json({
        message: "done",
        data: {
            cart: carts,
            products: products,
        },
    });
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
    try {
        // 1. Grab query parameters and set defaults (fallback to page 1, limit 10)
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        // Calculate the starting offset point for SQL
        // e.g., Page 1: (1-1)*10 = 0. Page 2: (2-1)*10 = 10.
        const offset = (page - 1) * limit;

        // 2. Get the total count of products in your database for frontend math
        const countResult = await postgres.query(
            "SELECT COUNT(*) FROM products",
        );
        const totalProducts = parseInt(countResult.rows[0].count);
        const totalPages = Math.ceil(totalProducts / limit);

        // 3. Fetch ONLY the sliced chunk of products using LIMIT and OFFSET
        const results = await postgres.query(
            "SELECT * FROM products ORDER BY id LIMIT $1 OFFSET $2",
            [limit, offset],
        );

        // 4. Map through the rows and assign image paths exactly as you did before
        const products = results.rows.map((row, index) => {
            // Important: offset + index ensures your image cycling doesn't reset on every page load
            const globalIndex = offset + index;
            return { ...row, img: imgUrls[globalIndex % imgUrls.length] };
        });

        // 5. Respond matching the clean data structure your frontend Grid expects
        res.json({
            message: "done",
            data: {
                cart: req.session.cart || [],
                products: products || [],
                pagination: {
                    currentPage: page,
                    totalPages: totalPages,
                    totalProducts: totalProducts,
                },
            },
        });
    } catch (error) {
        console.error("Database pagination error:", error);
        res.status(500).json({ message: "Internal server error", data: null });
    }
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
        message: `${act.toUpperCase()} | `,
        data: { cart: req.session.cart },
    });
});

router.get("/api/error", (req, res) => {
    res.json({ message: " it is invalide", data: { user: null, cart: [] } });
});
router.use((err, req, res, next) => {
    console.log("this is the error handler", err);
    res.json({ message: err.message, data: null });
});

module.exports = router;
