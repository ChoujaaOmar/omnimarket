const router = require("express").Router()
// const cors = require("cors");
// const { User, session } = require("../databases/mongo");

// const passport = require("../authentication/passport");
const postgres = require("../databases/pg");
// const jwt = require("../authentication/jwt");
const { validating } = require("../utils/middlewares");
// const fs = require("fs");
// const { hashFunc, compareFun } = require("../utils/hashFunc");
// const { upload, deleteImage } = require("../utils/multer");


router.get("/", validating, async (req, res) => {
    const results = await postgres.query(
        "SELECT * FROM products WHERE amount_available > 0",
    );
    const cart = req.session.cart;
    // const carts = results.rows.;
    // const products = results.rows.map((row, index) => {
    //     return { ...row, img: imgUrls[index % imgUrls.length] };
    // });
    const products = results.rows;
    const carts = products.filter((r) => cart.includes(r.id));
    // cart = carts.filter((r) => products.some((p) => p.id === r));
    res.json({
        message: "done",
        data: {
            cart: cart,
            products: carts,
        },
    });
});

router.post("/:act", validating, async (req, res) => {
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

module.exports = router