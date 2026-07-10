
const router = require("express").Router()

// const { User, session } = require("../databases/mongo");

// const passport = require("../authentication/passport");
const postgres = require("../databases/pg");
// const jwt = require("../authentication/jwt");
const { validating } = require("../utils/middlewares");
// const fs = require("fs");
// const { hashFunc, compareFun } = require("../utils/hashFunc");
// const { json } = require("body-parser");
// const { upload, deleteImage } = require("../utils/multer");


router.get("/", validating, async (req, res) => {
    try {
        // 1. Grab query parameters and set defaults (fallback to page 1, limit 10)
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        // Calculate the starting offset point for SQL
        const offset = (page - 1) * limit;

        // 2. Get the total count of products in your database for frontend math
        const countResult = await postgres.query(
            "SELECT COUNT(*) FROM products WHERE amount_available > 0",
        );
        const totalProducts = parseInt(countResult.rows[0].count);
        const totalPages = Math.ceil(totalProducts / limit);

        // 3. Fetch ONLY the sliced chunk of products using LIMIT and OFFSET
        const results = await postgres.query(
            "SELECT * FROM products  WHERE amount_available > 0 ORDER BY id LIMIT $1 OFFSET $2",
            [limit, offset],
        );

        // 4. Map through the rows and assign image paths exactly as you did before
        // const products = results.rows.map((row, index) => {
        //     // Important: offset + index ensures your image cycling doesn't reset on every page load
        //     const globalIndex = offset + index;
        //     return { ...row, img: imgUrls[globalIndex % imgUrls.length] };
        // });
        const products = results.rows;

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
        res.status(500).json({ message: "Internal server error", data: null });
    }
});

module.exports = router