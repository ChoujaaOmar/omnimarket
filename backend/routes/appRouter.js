const express = require("express");
const cors = require("cors");
const { User, session } = require("../databases/mongo");
const router = express.Router();
// const passport = require("../authentication/passport");
const postgres = require("../databases/pg");
// const jwt = require("../authentication/jwt");
// const { validating } = require("../utils/middlewares");
const fs = require("fs");
// const { hashFunc, compareFun } = require("../utils/hashFunc");
const { json } = require("body-parser");
// const { upload, deleteImage } = require("../utils/multer");
const buyerRouter = require("./buyer");
const vendorRouter = require("./vendor");
const cartRouter = require("./cart");
const productsRouter = require("./products");
const AppError = require("../utils/AppError");
const warpFnc = require("../utils/wrapFnc");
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
router.use("/api/buyer/", buyerRouter);
router.use("/api/vendor/", vendorRouter);
router.use("/api/cart/", cartRouter);
router.use("/api/products/", productsRouter);

router.post(
    "/api/purchase",
    warpFnc(async (req, res) => {
        const { id: productIds, u: username } = req.query;
        let cart = req.session.cart;
        if (!productIds || productIds.length === 0) return;
        if (productIds === "all") {
            const placeholders = cart
                .map((_, index) => `$${index + 1}`)
                .join(", ");
            const queryText = `
        UPDATE products 
        SET amount_purchased = amount_purchased + 1, amount_available= amount_available -1
        WHERE id IN (${placeholders})
       RETURNING id, amount_purchased, amount_available;
    `;

            try {
                const results = await postgres.query(queryText, cart);
                req.session.cart = [];
                const result = await User.findOneAndUpdate(
                    { username },
                    { $set: { cart: [] } },
                );
                return res.json({
                    message: "done",
                    data: {
                        cart: [],
                    },
                });
            } catch (err) {
                throw new AppError(err.message, 400);
            }
        } else {
            const queryText = `
        UPDATE products 
        SET amount_purchased = amount_purchased + 1, amount_available= amount_available -1
        WHERE id = $1
       RETURNING id, amount_purchased, amount_available;`;

            try {
                const results = await postgres.query(queryText, [
                    parseInt(productIds),
                ]);

                req.session.cart = cart.filter(
                    (c) => c !== parseInt(productIds),
                );
                
                const result = await User.findOneAndUpdate(
                    { username },
                    { $set: { cart: req.session.cart } },
                );
                return res.json({
                    message: "done",
                    data: {
                        cart: req.session.cart,
                    },
                });
            } catch (err) {
                console.error("Error batch updating products:", err);
                throw err;
            }
        }
    }),
);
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
router.get("/api/error", (req, res) => {
    res.json({ message: " it is invalide", data: { user: null, cart: [] } });
});

router.use((err, req, res, next) => {
    res.json({ message: err.message, data: { user: null, cart: [] } });
});

module.exports = router;
