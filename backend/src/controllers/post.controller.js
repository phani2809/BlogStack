const mongoose = require("mongoose");
const Post = require("../models/Post");
const Comment = require("../models/Comment");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { generateUniqueSlug } = require("../utils/slug");
const { ROLES } = require("../config/constants");

const parseTags = (tags) => {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags.map((tag) => String(tag).trim()).filter(Boolean);
  return String(tags)
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
};

const toPostPayload = (post, userId = null) => ({
  ...post,
  likesCount: post.likes?.length || 0,
  likedByMe: userId ? post.likes?.some((id) => String(id) === String(userId)) : false,
});

const getPosts = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 9);
  const search = String(req.query.search || "").trim();
  const category = String(req.query.category || "").trim();
  const tags = parseTags(req.query.tags);
  const sortBy = String(req.query.sort || "latest");
  const status = String(req.query.status || "").trim();
  const author = String(req.query.author || "").trim();

  const filters = {
    status: "published",
  };

  const canUseStatusFilter =
    req.user && [ROLES.ADMIN, ROLES.AUTHOR].includes(req.user.role);

  if (canUseStatusFilter && ["draft", "published"].includes(status)) {
    filters.status = status;
  }

  if (canUseStatusFilter && author && mongoose.Types.ObjectId.isValid(author)) {
    filters.author = author;
  }

  if (search) {
    filters.$or = [
      { title: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } },
      { tags: { $regex: search, $options: "i" } },
    ];
  }

  if (category) {
    filters.category = { $regex: `^${category}$`, $options: "i" };
  }

  if (tags.length > 0) {
    filters.tags = { $in: tags };
  }

  const sortMap = {
    latest: { createdAt: -1 },
    popular: { views: -1, commentsCount: -1, createdAt: -1 },
    liked: { likes: -1, createdAt: -1 },
  };

  const total = await Post.countDocuments(filters);
  const posts = await Post.find(filters)
    .populate("author", "name profileImage role")
    .sort(sortMap[sortBy] || sortMap.latest)
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  return res.status(200).json({
    posts: posts.map((post) => toPostPayload(post, req.user?._id)),
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

const getTrendingPosts = asyncHandler(async (req, res) => {
  const posts = await Post.aggregate([
    { $match: { status: "published" } },
    {
      $addFields: {
        likesCount: { $size: "$likes" },
        score: {
          $add: [
            { $multiply: [{ $size: "$likes" }, 3] },
            "$views",
            { $multiply: ["$commentsCount", 2] },
          ],
        },
      },
    },
    { $sort: { score: -1, createdAt: -1 } },
    { $limit: 6 },
  ]);

  await Post.populate(posts, {
    path: "author",
    select: "name profileImage role",
  });

  return res.status(200).json({ posts });
});

const getPostBySlug = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug }).populate(
    "author",
    "name profileImage role"
  );

  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  const canReadDraft =
    req.user &&
    (String(post.author._id) === String(req.user._id) || req.user.role === ROLES.ADMIN);

  if (post.status === "draft" && !canReadDraft) {
    return res.status(404).json({ message: "Post not found" });
  }

  post.views += 1;
  await post.save();

  return res.status(200).json({ post: toPostPayload(post.toObject(), req.user?._id) });
});

const createPost = asyncHandler(async (req, res) => {
  const { title, content, category, tags, status } = req.body;

  const slug = await generateUniqueSlug(Post, title);

  const post = await Post.create({
    title,
    slug,
    content,
    author: req.user._id,
    category,
    tags: parseTags(tags),
    status: status === "published" ? "published" : "draft",
    coverImage: req.file ? `/uploads/covers/${req.file.filename}` : "",
    publishedAt: status === "published" ? new Date() : null,
  });

  const populated = await Post.findById(post._id).populate("author", "name profileImage role").lean();

  return res.status(201).json({
    message: "Post created successfully",
    post: toPostPayload(populated, req.user._id),
  });
});

const getMyPosts = asyncHandler(async (req, res) => {
  const filters = {
    author: req.user._id,
  };

  if (req.query.status && ["draft", "published"].includes(req.query.status)) {
    filters.status = req.query.status;
  }

  const posts = await Post.find(filters).sort({ createdAt: -1 }).lean();

  return res.status(200).json({ posts: posts.map((post) => toPostPayload(post, req.user._id)) });
});

const updatePost = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(postId)) {
    return res.status(400).json({ message: "Invalid post id" });
  }

  const post = await Post.findById(postId);
  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  const canEdit =
    String(post.author) === String(req.user._id) || req.user.role === ROLES.ADMIN;

  if (!canEdit) {
    return res.status(403).json({ message: "Not authorized to edit this post" });
  }

  const { title, content, category, tags, status } = req.body;

  if (title && title !== post.title) {
    post.title = title;
    post.slug = await generateUniqueSlug(Post, title, post._id);
  }

  if (typeof content === "string") post.content = content;
  if (typeof category === "string") post.category = category;
  if (tags !== undefined) post.tags = parseTags(tags);

  if (req.file) {
    post.coverImage = `/uploads/covers/${req.file.filename}`;
  }

  if (status && ["draft", "published"].includes(status)) {
    post.status = status;
    if (status === "published" && !post.publishedAt) {
      post.publishedAt = new Date();
    }
    if (status === "draft") {
      post.publishedAt = null;
    }
  }

  await post.save();

  const updated = await Post.findById(post._id).populate("author", "name profileImage role").lean();

  return res.status(200).json({ message: "Post updated", post: toPostPayload(updated, req.user._id) });
});

const deletePost = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(postId)) {
    return res.status(400).json({ message: "Invalid post id" });
  }

  const post = await Post.findById(postId);
  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  const canDelete =
    String(post.author) === String(req.user._id) || req.user.role === ROLES.ADMIN;

  if (!canDelete) {
    return res.status(403).json({ message: "Not authorized to delete this post" });
  }

  await Promise.all([
    Post.findByIdAndDelete(postId),
    Comment.deleteMany({ post: postId }),
    User.updateMany({ bookmarks: postId }, { $pull: { bookmarks: postId } }),
  ]);

  return res.status(200).json({ message: "Post deleted successfully" });
});

const publishPost = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const post = await Post.findById(postId);
  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  const canPublish =
    String(post.author) === String(req.user._id) || req.user.role === ROLES.ADMIN;

  if (!canPublish) {
    return res.status(403).json({ message: "Not authorized to publish this post" });
  }

  post.status = "published";
  post.publishedAt = new Date();
  await post.save();

  return res.status(200).json({ message: "Post published", post });
});

const togglePostLike = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const post = await Post.findById(postId);
  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  const liked = post.likes.some((id) => String(id) === String(req.user._id));

  if (liked) {
    post.likes = post.likes.filter((id) => String(id) !== String(req.user._id));
  } else {
    post.likes.push(req.user._id);
  }

  await post.save();

  return res.status(200).json({
    message: liked ? "Post unliked" : "Post liked",
    liked: !liked,
    likesCount: post.likes.length,
  });
});

const toggleBookmark = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const post = await Post.findById(postId);
  if (!post || post.status !== "published") {
    return res.status(404).json({ message: "Post not found" });
  }

  const user = await User.findById(req.user._id);

  const bookmarked = user.bookmarks.some((id) => String(id) === String(postId));

  if (bookmarked) {
    user.bookmarks = user.bookmarks.filter((id) => String(id) !== String(postId));
  } else {
    user.bookmarks.push(postId);
  }

  await user.save();

  return res.status(200).json({
    message: bookmarked ? "Bookmark removed" : "Post bookmarked",
    bookmarked: !bookmarked,
  });
});

module.exports = {
  getPosts,
  getTrendingPosts,
  getPostBySlug,
  createPost,
  getMyPosts,
  updatePost,
  deletePost,
  publishPost,
  togglePostLike,
  toggleBookmark,
};
