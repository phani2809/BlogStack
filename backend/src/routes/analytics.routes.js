const express = require("express");
const {
  getAuthorAnalytics,
  getAdminAnalytics,
} = require("../controllers/analytics.controller");
const { protect, authorize } = require("../middleware/auth.middleware");
const { ROLES } = require("../config/constants");

const router = express.Router();

router.get("/author", protect, authorize(ROLES.AUTHOR, ROLES.ADMIN), getAuthorAnalytics);
router.get("/admin", protect, authorize(ROLES.ADMIN), getAdminAnalytics);

module.exports = router;
