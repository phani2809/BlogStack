const express = require("express");
const { body, param } = require("express-validator");
const {
  getCommentsByPost,
  addComment,
  updateComment,
  deleteComment,
  toggleCommentLike,
} = require("../controllers/comment.controller");
const { protect } = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");

const router = express.Router();

router.get(
  "/post/:postId",
  [param("postId").isMongoId().withMessage("Invalid post id")],
  validate,
  getCommentsByPost
);

router.post(
  "/post/:postId",
  protect,
  [
    param("postId").isMongoId().withMessage("Invalid post id"),
    body("content").trim().notEmpty().withMessage("Comment is required"),
    body("parent").optional().isMongoId().withMessage("Invalid parent id"),
  ],
  validate,
  addComment
);

router.put(
  "/:commentId",
  protect,
  [
    param("commentId").isMongoId().withMessage("Invalid comment id"),
    body("content").trim().notEmpty().withMessage("Comment is required"),
  ],
  validate,
  updateComment
);

router.delete(
  "/:commentId",
  protect,
  [param("commentId").isMongoId().withMessage("Invalid comment id")],
  validate,
  deleteComment
);

router.post(
  "/:commentId/like",
  protect,
  [param("commentId").isMongoId().withMessage("Invalid comment id")],
  validate,
  toggleCommentLike
);

module.exports = router;
