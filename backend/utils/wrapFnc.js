function wrapFnc(fnc) {
    return function (req, res, next) {
        fnc(req, res, next).catch(next);
    };
}

module.exports = wrapFnc;
