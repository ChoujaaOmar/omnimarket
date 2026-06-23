const mongoose = require("mongoose");
const mongoSession = require("express-session");
const MongoStore = require("connect-mongo").default;
const passportLocalMongoose = require("passport-local-mongoose").default;
const Shema = mongoose.Schema;
require("dotenv").config();
mongoose.connect(process.env.MONOG_CONNECTION).then(() => {
    console.log("connected seccusfully to mongoDB");
});

const userSchema = new Shema({
    username: {
        type: String,
        required: [true, "Username is required"],
        unique: true,
        trim: true,
        minlength: [3, "Username must be at least 3 characters long"],
    },
    email: {
        type: String,
        required: [true, "Email address is required"],
        unique: true,
        trim: true,
        lowercase: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            "Please fill a valid email address",
        ],
    },
    role: {
        type: String,
        default: "admin",
        trim: true,
        lowercase: true,
    },
    cart: {
        type: [Number],
        default: []

    }
});

userSchema.plugin(passportLocalMongoose);

const User = mongoose.model("User", userSchema);

console.log(process.env.SESSION_KEY);

const session = mongoSession({
    secret: process.env.SESSION_KEY, // Change this to a strong secret
    resave: true, // Don't save session if unmodified
    saveUninitialized: false, // Don't create session until something is stored
    store: MongoStore.create({
        // ttl: 24 * 60 * 60, // Session expiration: 1 day (in seconds)
        autoRemove: "native", // Let MongoDB handle expired session cleanup
        client: mongoose.connection.getClient(),
        collectionName: "sessions",
    }),

    cookie: {
        // maxAge: 1000 * 60 * 60 * 24, // Cookie expiration: 1 day (in milliseconds)
        secure: false, // Set to true if using HTTPS/Production
        httpOnly: true, // Helps protect against XSS attacks
    },
});

module.exports = { User, session };
