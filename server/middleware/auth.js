const jwt = require("jsonwebtoken");

// The secret signs login tokens. It must come from the environment, never from code.
const SECRET =
  process.env.JWT_SECRET ||
  (process.env.NODE_ENV === "production" ? null : "dev-only-secret-change-me");

if (!SECRET) {
  console.error("JWT_SECRET is required when NODE_ENV=production");
  process.exit(1);
}

function signToken(user) {
  return jwt.sign({ sub: String(user._id) }, SECRET, { expiresIn: "7d" });
}

// Blocks the request unless a valid "Authorization: Bearer <token>" header is sent
function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [type, token] = header.split(" ");
  if (type !== "Bearer" || !token) {
    return res.status(401).json({ error: "Login required" });
  }
  try {
    req.userId = jwt.verify(token, SECRET).sub;
    next();
  } catch (err) {
    res.status(401).json({ error: "Session expired or invalid, please log in again" });
  }
}

module.exports = { signToken, requireAuth };