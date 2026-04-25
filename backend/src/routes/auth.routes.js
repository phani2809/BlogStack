const express = require("express");
const { body } = require("express-validator");
const {
  register,
  login,
  getMe,
  syncClerkSession,
} = require("../controllers/auth.controller");
const { protect, protectClerk } = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");

const router = express.Router();

router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
    body("role")
      .optional()
      .isIn(["Author", "Reader"])
      .withMessage("Role must be Author or Reader"),
  ],
  validate,
  register
);

router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  login
);

router.get("/me", protect, getMe);

router.post(
  "/clerk/sync",
  protectClerk,
  [
    body("role")
      .optional()
      .isIn(["Author", "Reader"])
      .withMessage("Role must be Author or Reader"),
    body("name").optional().isString().trim(),
    body("email").optional().isEmail().withMessage("Valid email is required"),
  ],
  validate,
  syncClerkSession
);

module.exports = router;
