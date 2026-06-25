const passport = require("passport");
const { User } = require("../databases/mongo");
const LocalStrategy = require("passport-local");

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

module.exports = passport;
