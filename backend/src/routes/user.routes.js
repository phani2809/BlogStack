const express = require("express");
const { body, param } = require("express-validator");
const {
  getMyProfile,
  updateMyProfile,
  becomeAuthor,
  getPublicProfile,
  toggleFollowAuthor,
  getAllUsers,
  updateUserRole,
  deleteUser,
} = require("../controllers/user.controller");
const { protect, authorize } = require("../middleware/auth.middleware");
const { ROLES } = require("../config/constants");
const upload = require("../middleware/upload.middleware");
const validate = require("../middleware/validate.middleware");

const router = express.Router();

router.get("/me", protect, getMyProfile);
router.put(
  "/me",
  protect,
  upload.single("profileImage"),
  [
    body("name").optional().trim().isLength({ min: 2 }).withMessage("Name is too short"),
    body("bio").optional().isLength({ max: 280 }).withMessage("Bio is too long"),
  ],
  validate,
  updateMyProfile
);
router.patch("/me/become-author", protect, becomeAuthor);

router.post(
  "/:userId/follow",
  protect,
  [param("userId").isMongoId().withMessage("Invalid user id")],
  validate,
  toggleFollowAuthor
);

router.get(
  "/:userId",
  [param("userId").isMongoId().withMessage("Invalid user id")],
  validate,
  getPublicProfile
);

router.get("/", protect, authorize(ROLES.ADMIN), getAllUsers);
router.patch(
  "/:userId/role",
  protect,
  authorize(ROLES.ADMIN),
  [
    param("userId").isMongoId().withMessage("Invalid user id"),
    body("role").isIn(Object.values(ROLES)).withMessage("Invalid role"),
  ],
  validate,
  updateUserRole
);
router.delete(
  "/:userId",
  protect,
  authorize(ROLES.ADMIN),
  [param("userId").isMongoId().withMessage("Invalid user id")],
  validate,
  deleteUser
);

module.exports = router;
