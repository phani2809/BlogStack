const express = require("express");
const { body, param, query } = require("express-validator");
const {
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
} = require("../controllers/post.controller");
const { protect, optionalProtect, authorize } = require("../middleware/auth.middleware");
const { ROLES } = require("../config/constants");
const upload = require("../middleware/upload.middleware");
const validate = require("../middleware/validate.middleware");

const router = express.Router();

router.get(
  "/",
  optionalProtect,
  [
    query("page").optional().isInt({ min: 1 }).withMessage("page must be a positive integer"),
    query("limit").optional().isInt({ min: 1, max: 20 }).withMessage("limit must be 1-20"),
  ],
  validate,
  getPosts
);
router.get("/trending", getTrendingPosts);
router.get("/my", protect, authorize(ROLES.AUTHOR, ROLES.ADMIN), getMyPosts);
router.get("/:slug", optionalProtect, getPostBySlug);

router.post(
  "/",
  protect,
  authorize(ROLES.AUTHOR, ROLES.ADMIN),
  upload.single("coverImage"),
  [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("content").trim().notEmpty().withMessage("Content is required"),
    body("category").trim().notEmpty().withMessage("Category is required"),
    body("status").optional().isIn(["draft", "published"]),
  ],
  validate,
  createPost
);

router.put(
  "/:postId",
  protect,
  authorize(ROLES.AUTHOR, ROLES.ADMIN),
  upload.single("coverImage"),
  [param("postId").isMongoId().withMessage("Invalid post id")],
  validate,
  updatePost
);

router.delete(
  "/:postId",
  protect,
  authorize(ROLES.AUTHOR, ROLES.ADMIN),
  [param("postId").isMongoId().withMessage("Invalid post id")],
  validate,
  deletePost
);

router.patch(
  "/:postId/publish",
  protect,
  authorize(ROLES.AUTHOR, ROLES.ADMIN),
  [param("postId").isMongoId().withMessage("Invalid post id")],
  validate,
  publishPost
);

router.post(
  "/:postId/like",
  protect,
  [param("postId").isMongoId().withMessage("Invalid post id")],
  validate,
  togglePostLike
);

router.post(
  "/:postId/bookmark",
  protect,
  [param("postId").isMongoId().withMessage("Invalid post id")],
  validate,
  toggleBookmark
);

module.exports = router;
