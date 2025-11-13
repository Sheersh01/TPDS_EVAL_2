const jwt = require("jsonwebtoken");
require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET || "change_this_dev_secret";

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Missing token" });
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      // Helpful debug during development: log token and verification error
      console.error("JWT verification failed:", {
        error: err && err.message,
        token: token ? token.slice(0, 20) + "..." : token,
      });
      return res.status(403).json({ error: "Invalid token" });
    }
    req.user = { id: user.id };
    next();
  });
}

module.exports = { authenticateToken };
