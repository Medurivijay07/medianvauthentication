const express = require("express");
const { body } = require("express-validator");
const { register, login } = require("../controllers/authController");

const router = express.Router();

// POST /api/register
router.post(
  "/register",
  [
    body("username").notEmpty().withMessage("Username is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("contactNo")
      .notEmpty()
      .withMessage("Contact number is required")
      .isLength({ min: 6 })
      .withMessage("Contact number seems too short"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters")
  ],
  register
);

// POST /api/login
router.post(
  "/login",
  [
    body("identifier")
      .notEmpty()
      .withMessage("Email or Contact number is required"),
    body("password").notEmpty().withMessage("Password is required")
  ],
  login
);

module.exports = router;
