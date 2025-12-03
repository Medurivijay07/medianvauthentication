const express = require("express");
const { home } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/home (protected)
router.get("/home", authMiddleware, home);

module.exports = router;
