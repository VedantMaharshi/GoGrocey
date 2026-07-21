// authSeller.js
import jwt from "jsonwebtoken";

export const authSeller = async (req, res, next) => {
  // Accept seller token from cookie or request headers (for API clients)
  const tokenFromCookie = req.cookies?.sellerToken;
  const tokenFromHeader = req.headers?.token || req.headers?.authorization;
  let token = tokenFromCookie || tokenFromHeader;

  // If authorization header uses Bearer scheme, extract the token
  if (token && typeof token === "string" && token.startsWith("Bearer ")) {
    token = token.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({ message: "Unauthorized", success: false });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.seller = decoded;
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token", success: false });
  }
};