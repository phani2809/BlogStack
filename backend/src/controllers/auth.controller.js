const User = require("../models/User");
const crypto = require("crypto");
const asyncHandler = require("../utils/asyncHandler");
const generateToken = require("../utils/generateToken");
const { ROLES } = require("../config/constants");

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  profileImage: user.profileImage,
  bio: user.bio,
  followersCount: user.followers?.length || 0,
  followingCount: user.following?.length || 0,
  createdAt: user.createdAt,
});

const resolveEmailFromClaims = (claims = {}) => {
  const candidates = [
    claims.email,
    claims.email_address,
    claims.primary_email_address,
    claims?.unsafe_metadata?.email,
  ];

  const email = candidates.find((value) => typeof value === "string" && value.includes("@"));
  return email ? email.toLowerCase() : "";
};

const resolveNameFromClaims = (claims = {}) => {
  if (typeof claims.name === "string" && claims.name.trim()) {
    return claims.name.trim();
  }

  const joined = `${claims.given_name || ""} ${claims.family_name || ""}`.trim();
  if (joined) return joined;

  if (typeof claims.username === "string" && claims.username.trim()) {
    return claims.username.trim();
  }

  return "Blogstack User";
};

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return res.status(409).json({ message: "Email is already registered" });
  }

  const safeRole = role === ROLES.AUTHOR ? ROLES.AUTHOR : ROLES.READER;

  const user = await User.create({
    name,
    email,
    password,
    role: safeRole,
  });

  const token = generateToken(user._id);

  return res.status(201).json({
    message: "Registration successful",
    token,
    user: sanitizeUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = generateToken(user._id);

  return res.status(200).json({
    message: "Login successful",
    token,
    user: sanitizeUser(user),
  });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  return res.status(200).json({ user: sanitizeUser(user) });
});

const syncClerkSession = asyncHandler(async (req, res) => {
  const clerkAuth = req.clerkAuth || {};
  const clerkId = clerkAuth.userId;
  const claims = clerkAuth.sessionClaims || {};

  if (!clerkId) {
    return res.status(401).json({ message: "Invalid Clerk session" });
  }

  const fallbackEmail = typeof req.body.email === "string" ? req.body.email.trim() : "";
  const email = resolveEmailFromClaims(claims) || fallbackEmail.toLowerCase();

  if (!email) {
    return res.status(400).json({
      message: "Unable to resolve email from Clerk session. Ensure email is verified in Clerk.",
    });
  }

  const requestedRole = req.body.role === ROLES.AUTHOR ? ROLES.AUTHOR : ROLES.READER;
  const displayName =
    (typeof req.body.name === "string" && req.body.name.trim()) || resolveNameFromClaims(claims);

  const profileImage =
    claims.image_url || claims.picture || claims.avatar || claims.profile_image_url || "";

  const user = await User.findOne({
    $or: [{ clerkId }, { email }],
  });

  let dbUser = user;

  if (!dbUser) {
    const generatedPassword = crypto.randomBytes(24).toString("hex");
    dbUser = await User.create({
      name: displayName,
      email,
      password: generatedPassword,
      role: requestedRole,
      clerkId,
      profileImage,
    });
  } else {
    let shouldSave = false;

    if (!dbUser.clerkId) {
      dbUser.clerkId = clerkId;
      shouldSave = true;
    }

    if (!dbUser.name && displayName) {
      dbUser.name = displayName;
      shouldSave = true;
    }

    if (!dbUser.profileImage && profileImage) {
      dbUser.profileImage = profileImage;
      shouldSave = true;
    }

    if (shouldSave) {
      await dbUser.save();
    }
  }

  const token = generateToken(dbUser._id);

  return res.status(200).json({
    message: "Clerk session synced",
    token,
    user: sanitizeUser(dbUser),
  });
});

module.exports = {
  register,
  login,
  getMe,
  syncClerkSession,
};
