const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  let token = req.headers["authorization"];
  if (!token) return res.status(401).json("محتاج تسجيل دخول");

  // accept both 'Bearer <token>' and raw token
  if (typeof token === 'string' && token.toLowerCase().startsWith('bearer ')) {
    token = token.slice(7);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (err) {
    res.status(401).json("توكن غير صالح");
  }
};

module.exports = verifyToken;
