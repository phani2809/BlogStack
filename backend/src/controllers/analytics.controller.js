const Post = require("../models/Post");
const Comment = require("../models/Comment");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const getAuthorAnalytics = asyncHandler(async (req, res) => {
  const authorId = req.user._id;

  const posts = await Post.find({ author: authorId }).lean();

  const totals = posts.reduce(
    (acc, post) => {
      acc.views += post.views || 0;
      acc.likes += post.likes?.length || 0;
      acc.comments += post.commentsCount || 0;
      return acc;
    },
    { views: 0, likes: 0, comments: 0 }
  );

  const statusBreakdown = posts.reduce(
    (acc, post) => {
      if (post.status === "published") acc.published += 1;
      else acc.draft += 1;
      return acc;
    },
    { published: 0, draft: 0 }
  );

  const monthlyData = await Post.aggregate([
    { $match: { author: authorId } },
    {
      $group: {
        _id: { month: { $month: "$createdAt" }, year: { $year: "$createdAt" } },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  const topPosts = await Post.find({ author: authorId })
    .sort({ views: -1, commentsCount: -1, createdAt: -1 })
    .limit(5)
    .select("title slug views commentsCount likes createdAt")
    .lean();

  return res.status(200).json({
    totals,
    postCount: posts.length,
    statusBreakdown,
    monthlyData,
    topPosts: topPosts.map((post) => ({
      ...post,
      likesCount: post.likes?.length || 0,
    })),
  });
});

const getAdminAnalytics = asyncHandler(async (req, res) => {
  const [usersCount, postsCount, commentsCount] = await Promise.all([
    User.countDocuments(),
    Post.countDocuments(),
    Comment.countDocuments(),
  ]);

  const postsByStatus = await Post.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  const roleStats = await User.aggregate([
    {
      $group: {
        _id: "$role",
        count: { $sum: 1 },
      },
    },
  ]);

  return res.status(200).json({
    usersCount,
    postsCount,
    commentsCount,
    postsByStatus,
    roleStats,
  });
});

module.exports = {
  getAuthorAnalytics,
  getAdminAnalytics,
};
