const express = require("express");
const cors = require("cors");
const { User, session } = require("../databases/mongo");
const router = express.Router();
const passport = require("../authentication/passport");
const postgres = require("../databases/pg");
const jwt = require("../authentication/jwt");
const { validating } = require("../utils/middlewares");
const imgUrls = require("../assets/imageFetch");

const { hashFunc, compareFun } = require("../utils/hashFunc");
const { json } = require("body-parser");
const upload = require("../utils/multer");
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
router.post("/api/purchase", async (req, res) => {
    const { id: productIds, u: username } = req.query;
    let cart = req.session.cart;
    if (!productIds || productIds.length === 0) return;
    if (productIds === "all") {
        const placeholders = cart.map((_, index) => `$${index + 1}`).join(", ");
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
            console.error("Error batch updating products:", err);
            throw err;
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

            // console.log("Updated products successfully:", results.rows);

            // console.log("before" , req.session.cart)
            req.session.cart = cart.filter((c) => c !== parseInt(productIds));
            //    console.log("after" , req.session.cart)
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
});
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
            cart: [],
            products: [],
        },
    });
});
router.post("/api/vendor/login", async (req, res) => {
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
        console.log("hihjhdfgoigdljdfflsdkfsdkl,f;");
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
        // console.log("from/appi/vendor/loing", products.rows);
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
// router.post("/api/vendor/addProduct", validating, async (req, res) => {
//     const { title, price, category, amount_available, vendor_id } = req.body;
//     const results = await postgres.query(
//         "INSERT INTO products (title, price, category, amount_available, vendor_id) VALUES ($1, $2, $3, $4, $5) RETURNING *;",
//         [title, price, category, amount_available, vendor_id],
//     );
//     console.log(
//         "from api/vendor/addProduct:results de rows:    ",
//         results.rows,
//     );
//     res.json({
//         message: "added successfully",
//         data: {
//             product: results.rows[0],
//         },
//     });
// });
// 1. ADD PRODUCT ROUTE
router.post("/api/vendor/addProduct", validating, upload.single("image"), async (req, res) => {
    try {
        // Text fields are extracted from req.body (parsed out by multer)
        const { title, price, category, amount_available, vendor_id } = req.body;
        
        // Check if an image was uploaded. If yes, save its file path. If not, save null.
        const image_url = req.file ? `/uploads/${req.file.filename}` : null;

        // Make sure your database table has an 'image_url' column (VARCHAR/TEXT)
        const results = await postgres.query(
            "INSERT INTO products (title, price, category, amount_available, vendor_id, image_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *;",
            [title, price, category, amount_available, vendor_id, image_url],
        );

        console.log("from api/vendor/addProduct: results.rows:", results.rows);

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
});

// 2. UPDATE PRODUCT ROUTE
router.post("/api/vendor/updateProduct", validating, upload.single("image"), async (req, res) => {
    try {
        // CRITICAL FIX: In your React frontend, you appended fields directly to FormData 
        // (e.g., dataToSend.append("id", product.id)). They are flat inside req.body, NOT inside req.body.product.
        const { id, title, price, category, amount_available } = req.body;
        
        let results;

        // Check if a new image was uploaded during the update
        if (req.file) {
            const new_image_url = `/uploads/${req.file.filename}`;
            results = await postgres.query(
                "UPDATE products SET title = $2, price = $3, category = $4, amount_available = $5, image_url = $6 WHERE id = $1 RETURNING *;",
                [id, title, price, category, amount_available, new_image_url],
            );
        } else {
            // If no new image was uploaded, update the text data and keep the old image string intact
            results = await postgres.query(
                "UPDATE products SET title = $2, price = $3, category = $4, amount_available = $5 WHERE id = $1 RETURNING *;",
                [id, title, price, category, amount_available],
            );
        }

        console.log("from api/vendor/updateProduct: results.rows:", results.rows);

        if (results.rows.length === 0) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json({
            message: "updated successfully",
            data: {
                product: results.rows[0],
            },
        });
    } catch (error) {
        console.error("Error updating product:", error);
        res.status(500).json({ message: "Internal server error", data: null });
    }
});
router.post("/api/vendor/deleteProduct", validating, async (req, res) => {
    try {
        const deleteQuery = `DELETE FROM products WHERE id = $1 RETURNING *;`;
        const deleteRes = await postgres.query(deleteQuery, [req.body.id]);

        console.log(
            "from api/vendor/deleteProduct:results de rows:    ",
            deleteRes.rows,
        );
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
// router.post("/api/vendor/updateProduct", validating, async (req, res) => {
//     try {
//         const { id, title, price, category, amount_available } = req.body.product;
//         const results = await postgres.query(
//             "UPDATE products SET title = $2, price = $3, category = $4, amount_available = $5 WHERE id = $1 RETURNING *;",
//             [id, title, price, category, amount_available],
//         );
//         console.log(
//             "from api/vendor/updateProduct:results de rows:    ",
//             results.rows,
//         );
//         res.json({
//             message: "updated successfully",
//             data: {
//                 product: results.rows[0],
//             },
//         });
//     } catch (error) {
//         console.error("Error updating product:", error);
//         res.status(500).json({ message: "Internal server error", data: null });
//     }
// });

router.get("/api/cart", validating, async (req, res) => {
    const results = await postgres.query(
        "SELECT * FROM products WHERE amount_available > 0",
    );
    const cart = req.session.cart;
    // const carts = results.rows.;
    // const products = results.rows.map((row, index) => {
    //     return { ...row, img: imgUrls[index % imgUrls.length] };
    // });
    const products = results.rows
    const carts = products.filter((r) => cart.includes(r.id));

    res.json({
        message: "done",
        data: {
            cart: cart,
            products: carts,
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
        const products = results.rows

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
    res.json({ message: err.message, data: { user: null, cart: [] } });
});

module.exports = router;
