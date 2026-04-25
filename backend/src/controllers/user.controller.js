const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { ROLES } = require("../config/constants");

const buildImagePath = (file, folder) => {
  if (!file) return undefined;
  return `/uploads/${folder}/${file.filename}`;
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  bio: user.bio,
  profileImage: user.profileImage,
  followersCount: user.followers?.length || 0,
  followingCount: user.following?.length || 0,
  createdAt: user.createdAt,
});

const getMyProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate("bookmarks", "title slug coverImage category tags status createdAt")
    .lean();

  return res.status(200).json({ user: sanitizeUser(user), bookmarks: user.bookmarks || [] });
});

const updateMyProfile = asyncHandler(async (req, res) => {
  const { name, bio } = req.body;
  const user = await User.findById(req.user._id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  if (typeof name === "string" && name.trim()) {
    user.name = name.trim();
  }

  if (typeof bio === "string") {
    user.bio = bio;
  }

  const imagePath = buildImagePath(req.file, "profiles");
  if (imagePath) {
    user.profileImage = imagePath;
  }

  await user.save();

  return res.status(200).json({
    message: "Profile updated successfully",
    user: sanitizeUser(user),
  });
});

const becomeAuthor = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  if (user.role === ROLES.ADMIN || user.role === ROLES.AUTHOR) {
    return res.status(200).json({
      message: "Your account already has author access",
      user: sanitizeUser(user),
    });
  }

  user.role = ROLES.AUTHOR;
  await user.save();

  return res.status(200).json({
    message: "Author access enabled",
    user: sanitizeUser(user),
  });
});

const getPublicProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId)
    .select("name email role bio profileImage followers following createdAt")
    .lean();

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.status(200).json({ user: sanitizeUser(user) });
});

const toggleFollowAuthor = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (String(req.user._id) === String(userId)) {
    return res.status(400).json({ message: "You cannot follow yourself" });
  }

  const targetUser = await User.findById(userId);
  if (!targetUser) {
    return res.status(404).json({ message: "User not found" });
  }

  if (targetUser.role === ROLES.READER) {
    return res.status(400).json({ message: "You can only follow authors or admins" });
  }

  const currentUser = await User.findById(req.user._id);
  const alreadyFollowing = currentUser.following.some(
    (id) => String(id) === String(targetUser._id)
  );

  if (alreadyFollowing) {
    currentUser.following = currentUser.following.filter(
      (id) => String(id) !== String(targetUser._id)
    );
    targetUser.followers = targetUser.followers.filter(
      (id) => String(id) !== String(currentUser._id)
    );
  } else {
    currentUser.following.push(targetUser._id);
    targetUser.followers.push(currentUser._id);
  }

  await Promise.all([currentUser.save(), targetUser.save()]);

  return res.status(200).json({
    message: alreadyFollowing ? "Author unfollowed" : "Author followed",
    following: !alreadyFollowing,
  });
});

const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select("name email role profileImage createdAt").lean();
  return res.status(200).json({ users });
});

const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  const { userId } = req.params;

  if (!Object.values(ROLES).includes(role)) {
    return res.status(400).json({ message: "Invalid role value" });
  }

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  user.role = role;
  await user.save();

  return res.status(200).json({ message: "User role updated", user: sanitizeUser(user) });
});

const deleteUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  await User.findByIdAndDelete(userId);

  return res.status(200).json({ message: "User deleted successfully" });
});

module.exports = {
  getMyProfile,
  updateMyProfile,
  becomeAuthor,
  getPublicProfile,
  toggleFollowAuthor,
  getAllUsers,
  updateUserRole,
  deleteUser,
};
