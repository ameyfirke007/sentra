const jwt = require("jsonwebtoken");

const getCookieClearOptions = () => {
  const isProduction = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  };
};

const authMiddleware = (req, res, next) => {
  try {
    let token = null;

    // 1. Check cookies
    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    } 
    // 2. Check Authorization header (Bearer token)
    else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    // Normalize and sanitize token string
    if (token && typeof token === "string") {
      token = token.trim();
      if (token.startsWith("Bearer ")) {
        token = token.slice(7).trim();
      }
      if (token.startsWith('"') && token.endsWith('"')) {
        token = token.slice(1, -1).trim();
      }
    }

    // Check if token exists and is a non-empty, non-null string
    if (
      !token ||
      typeof token !== "string" ||
      token === "undefined" ||
      token === "null" ||
      token === ""
    ) {
      if (req.cookies && req.cookies.token) {
        res.clearCookie("token", getCookieClearOptions());
      }
      return res.status(401).json({
        message: "Authentication required. Please log in.",
      });
    }

    // A valid JWT must consist of 3 dot-separated Base64url parts (header.payload.signature)
    const parts = token.split(".");
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
      if (req.cookies && req.cookies.token) {
        res.clearCookie("token", getCookieClearOptions());
      }
      return res.status(401).json({
        message: "Authentication required. Please log in.",
      });
    }

    // Verify JWT signature and expiration
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "sentra_default_jwt_secret_key_2026"
    );

    // Store user information in request
    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };

    // Continue to the protected route
    next();

  } catch (error) {
    // If an invalid or expired cookie was supplied, clear it from browser
    if (req.cookies && req.cookies.token) {
      res.clearCookie("token", getCookieClearOptions());
    }

    return res.status(401).json({
      message: "Session expired or invalid. Please log in again.",
    });
  }
};

module.exports = authMiddleware;