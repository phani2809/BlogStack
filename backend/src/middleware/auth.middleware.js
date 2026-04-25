const jwt = require("jsonwebtoken");
const { getAuth } = require("@clerk/express");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const parseJwtToken = (req) => {
  const authHeader = req.headers.authorization || "";
  return authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;
};

const parseClerkAuth = (req) => {
  try {
    return getAuth(req);
  } catch (error) {
    return null;
  }
};

const getUserFromJwt = async (token) => {
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded?.userId) return null;
    return User.findById(decoded.userId).select("-password");
  } catch (error) {
    return null;
  }
};

const getUserFromClerk = async (req) => {
  const clerkAuth = parseClerkAuth(req);
  const clerkUserId = clerkAuth?.userId;

  if (!clerkUserId) {
    return null;
  }

  const user = await User.findOne({ clerkId: clerkUserId }).select("-password");
  return user || null;
};

const protect = asyncHandler(async (req, res, next) => {
  const token = parseJwtToken(req);
  const jwtUser = await getUserFromJwt(token);

  if (jwtUser) {
    req.user = jwtUser;
    return next();
  }

  const clerkUser = await getUserFromClerk(req);
  if (clerkUser) {
    req.user = clerkUser;
    return next();
  }

  return res.status(401).json({
    message: "Authentication required. Sign in with Clerk and sync your account.",
  });
});

const protectClerk = asyncHandler(async (req, res, next) => {
  const clerkAuth = parseClerkAuth(req);

  if (!clerkAuth?.userId) {
    return res.status(401).json({ message: "Valid Clerk session token is required" });
  }

  req.clerkAuth = clerkAuth;
  return next();
});

const optionalProtect = asyncHandler(async (req, res, next) => {
  const token = parseJwtToken(req);
  if (!token) {
    const clerkUser = await getUserFromClerk(req);
    if (clerkUser) {
      req.user = clerkUser;
    }
    return next();
  }

  const jwtUser = await getUserFromJwt(token);
  if (jwtUser) {
    req.user = jwtUser;
    return next();
  }

  const clerkUser = await getUserFromClerk(req);
  if (clerkUser) {
    req.user = clerkUser;
  }

  return next();
});

const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Authentication required" });
  }

  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "Not authorized for this action" });
  }

  return next();
};

module.exports = {
  protect,
  protectClerk,
  optionalProtect,
  authorize,
};
