const { sessionUser } = require("./auth.middleware");

// Optional protect — attaches user to req if token exists, but allows requests without token (guest)
const optionalProtect = async (req, res, next) => {
  req.user = await sessionUser(req.cookies.token);
  next();
};

module.exports = { optionalProtect };
