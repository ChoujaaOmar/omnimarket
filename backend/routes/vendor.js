const express = require("express");
const router = express.Router();
// const cors = require("cors");
// const { User, session } = require("../databases/mongo");
// const passport = require("../authentication/passport");
const postgres = require("../databases/pg");
const jwt = require("../authentication/jwt");
const { validating } = require("../utils/middlewares");
// const imgUrls = require("../assets/imageFetch");
// const fs = require("fs");
const { hashFunc, compareFun } = require("../utils/hashFunc");
// const { json } = require("body-parser");
const { upload, deleteImage } = require("../utils/multer");


router.post("/register", async (req, res) => {
    const { username, email, password, role } = req.body;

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
            cart: [],
            products: [],
        },
    });
});
router.post("/login", async (req, res) => {
    const { username, password, role } = req.body;
    const results = await postgres.query(
        `
        SELECT username, email, id, role, hash FROM vendors 
        WHERE username = $1
        LIMIT 1;
        `,
        [username],
    );

    if (results.rows.length === 0) {
        res.redirect("/api/error");
    } else {
        const { hash, ...user } = results.rows[0];
        const f = await compareFun(password, hash);
        if (!f) {
            return res.json({
                message: "Invalid!",
                data: {
                    user: null,
                    cart: null,
                },
            });
        }
        const products = await postgres.query(
            `
        SELECT * FROM products 
        WHERE vendor_id = $1
        `,
            [results.rows[0].id],
        );
        req.session.token = jwt.token(
            results.rows[0].id,
            results.rows[0].username,
            "vendor",
            results.rows[0].email,
            results.rows[0].id,
        );
        res.json({
            message: "seccussfully login!",
            data: {
                user: user,
                cart: [],
                products: products.rows,
            },
        });
    }
});

router.post(
    "/addProduct",
    validating,
    upload.single("image"),
    async (req, res) => {
        try {
            // Text fields are extracted from req.body (parsed out by multer)
            const {
                title,
                price,
                category,
                amount_available,
                vendor_id,
                description = "",
            } = req.body;

            // Check if an image was uploaded. If yes, save its file path. If not, save null.
            const image = req.file ? `${req.file.filename}` : null;
            // Make sure your database table has an 'image' column (VARCHAR/TEXT)
            const results = await postgres.query(
                "INSERT INTO products (title, price, category, amount_available, vendor_id,description, image) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *;",
                [
                    title,
                    price,
                    category,
                    amount_available,
                    vendor_id,
                    description,
                    image,
                ],
            );

            res.json({
                message: "added successfully",
                data: {
                    product: results.rows[0],
                },
            });
        } catch (error) {
            console.error("Error adding product:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    },
);

// 2. UPDATE PRODUCT ROUTE
router.post(
    "/updateProduct",
    validating,
    upload.single("image"),
    async (req, res) => {
        try {
            // CRITICAL FIX: In your React frontend, you appended fields directly to FormData
            // (e.g., dataToSend.append("id", product.id)). They are flat inside req.body, NOT inside req.body.product.
            const {
                id,
                title,
                price,
                category,
                amount_available,
                image = "",
                description = "",
            } = req.body;
            let results;

            // Check if a new image was uploaded during the update
            if (req.file && req.file.filename) {
                const new_image = req.file.filename;
                const oldImage = await postgres.query(
                    "SELECT image FROM products WHERE  id = $1 ",
                    [id],
                );
                const isDeleted = await deleteImage(oldImage.rows[0].image);
                if (isDeleted) {
                    results = await postgres.query(
                        "UPDATE products SET title = $2, price = $3, category = $4, amount_available = $5, description= $6, image = $7 WHERE id = $1 RETURNING *;",
                        [
                            id,
                            title,
                            price,
                            category,
                            amount_available,
                            description,
                            new_image,
                        ],
                    );
                } else {
                    throw new Error("can't delete the old image");
                }
            } else {
                // If no new image was uploaded, update the text data and keep the old image string intact
                results = await postgres.query(
                    "UPDATE products SET title = $2, price = $3, category = $4, amount_available = $5,  description = $6 WHERE id = $1 RETURNING *;",
                    [id, title, price, category, amount_available, description],
                );
            }

            if (results.rows.length === 0) {
                return res.json({ message: "Product not found", data: null });
            }

            res.json({
                message: "updated successfully",
                data: {
                    product: results.rows[0],
                },
            });
        } catch (error) {
            console.error("Error updating product:", error);
            res.json({
                message: error.message || "Internal server error",
                data: null,
            });
        }
    },
);
router.post("/deleteProduct", validating, async (req, res) => {
    try {
        const deleteQuery = `DELETE FROM products WHERE id = $1 RETURNING *;`;
        const deleteRes = await postgres.query(deleteQuery, [req.body.id]);

        const img = deleteRes.rows[0].image;
        if (img) {
            const isdeleted = await deleteImage(img);
        }
        res.json({
            message: "deleted successfully",
            data: {
                product: deleteRes.rows[0],
            },
        });
    } catch (error) {
        console.error("Error deleting product:", error);
        res.status(500).json({ message: "Internal server error", data: null });
    }
});


module.exports = router