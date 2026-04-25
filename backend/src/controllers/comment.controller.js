const mongoose = require("mongoose");
const Comment = require("../models/Comment");
const Post = require("../models/Post");
const asyncHandler = require("../utils/asyncHandler");
const { ROLES } = require("../config/constants");

const buildTree = (comments) => {
  const map = new Map();

  comments.forEach((comment) => {
    map.set(String(comment._id), { ...comment, replies: [] });
  });

  const roots = [];

  map.forEach((comment) => {
    if (comment.parent) {
      const parent = map.get(String(comment.parent));
      if (parent) {
        parent.replies.push(comment);
      } else {
        roots.push(comment);
      }
    } else {
      roots.push(comment);
    }
  });

  return roots;
};

const getCommentsByPost = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(postId)) {
    return res.status(400).json({ message: "Invalid post id" });
  }

  const comments = await Comment.find({ post: postId })
    .populate("user", "name profileImage role")
    .sort({ createdAt: 1 })
    .lean();

  return res.status(200).json({ comments: buildTree(comments) });
});

const addComment = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const { content, parent } = req.body;

  const post = await Post.findById(postId);
  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  if (post.status !== "published") {
    const isOwnerOrAdmin =
      String(post.author) === String(req.user._id) || req.user.role === ROLES.ADMIN;
    if (!isOwnerOrAdmin) {
      return res.status(403).json({ message: "Cannot comment on draft post" });
    }
  }

  if (parent) {
    const parentComment = await Comment.findById(parent);
    if (!parentComment || String(parentComment.post) !== String(postId)) {
      return res.status(400).json({ message: "Invalid parent comment" });
    }
  }

  const comment = await Comment.create({
    post: postId,
    user: req.user._id,
    content,
    parent: parent || null,
  });

  post.commentsCount += 1;
  await post.save();

  const populated = await Comment.findById(comment._id)
    .populate("user", "name profileImage role")
    .lean();

  return res.status(201).json({ message: "Comment added", comment: populated });
});

const updateComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const { content } = req.body;

  const comment = await Comment.findById(commentId);
  if (!comment) {
    return res.status(404).json({ message: "Comment not found" });
  }

  const canEdit =
    String(comment.user) === String(req.user._id) || req.user.role === ROLES.ADMIN;

  if (!canEdit) {
    return res.status(403).json({ message: "Not authorized to edit this comment" });
  }

  comment.content = content;
  await comment.save();

  const updated = await Comment.findById(comment._id)
    .populate("user", "name profileImage role")
    .lean();

  return res.status(200).json({ message: "Comment updated", comment: updated });
});

const deleteComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  const comment = await Comment.findById(commentId);
  if (!comment) {
    return res.status(404).json({ message: "Comment not found" });
  }

  const canDelete =
    String(comment.user) === String(req.user._id) || req.user.role === ROLES.ADMIN;

  if (!canDelete) {
    return res.status(403).json({ message: "Not authorized to delete this comment" });
  }

  const children = await Comment.find({ parent: comment._id }).select("_id").lean();
  const idsToDelete = [comment._id, ...children.map((child) => child._id)];

  await Comment.deleteMany({ _id: { $in: idsToDelete } });
  await Post.findByIdAndUpdate(comment.post, {
    $inc: { commentsCount: -idsToDelete.length },
  });

  return res.status(200).json({ message: "Comment deleted" });
});

const toggleCommentLike = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  const comment = await Comment.findById(commentId);
  if (!comment) {
    return res.status(404).json({ message: "Comment not found" });
  }

  const alreadyLiked = comment.likes.some((id) => String(id) === String(req.user._id));

  if (alreadyLiked) {
    comment.likes = comment.likes.filter((id) => String(id) !== String(req.user._id));
  } else {
    comment.likes.push(req.user._id);
  }

  await comment.save();

  return res.status(200).json({
    message: alreadyLiked ? "Comment unliked" : "Comment liked",
    liked: !alreadyLiked,
    likesCount: comment.likes.length,
  });
});

module.exports = {
  getCommentsByPost,
  addComment,
  updateComment,
  deleteComment,
  toggleCommentLike,
};
