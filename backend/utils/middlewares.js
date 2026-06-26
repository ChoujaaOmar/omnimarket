const jwt = require("../authentication/jwt");
const validating = (req, res, next) => {
    const verify = jwt.verify(req.session.token);
    if (verify.isValide) {
        // req.decoded = verify.result;
        return next();
    }
    const err = new Error(verify.message);
    next(err);
};

module.exports = { validating };
