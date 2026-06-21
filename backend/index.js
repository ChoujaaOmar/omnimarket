const express = require("express");
const cors = require("cors");
const app = express();
const { User, session } = require("./databases/mongo");
const PORT = process.env.PORT || 3000;
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const jwt = require("./authentication/jwt");

// require("dotenv").config();

app.use(
    cors({
        origin: function (origin, callback) {
            // If it's a browser request, origin will be the website's URL.
            // If it's Postman/Mobile, origin will be undefined.
            // We return 'true' to allow both scenarios.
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

          
            req.session.token = jwt.token(user.id, "adim", email, user.salt);
            return res.json({ message: "done" });
        }
        if (users.length > 1) {
            return res.json({
                message: "the username and the email already exist",
            });
        }
        const takenField = users[0].email === email ? "email" : "username";
        return res.json({ message: `the ${takenField} exist` });
    } catch (err) {
        return res.json({ message: "erroror"  });
    }
});
app.post("/api/login", (req, res) => {
    res.json({ message: "Hello from the login!" });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
