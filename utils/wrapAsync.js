module.exports = (fn) => {
    return (req, res, next) => {
        fn(req, res, next).catch(next); // comma, not dot
    };
};
