const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");

const {
  createUser,
  findUserByCompositeKey,
  findUserByIdentifier,
  incrementFailedAttempts,
  resetFailedAttempts
} = require("../models/userModel");

// POST /api/register
const register = async (req, res) => {
  // Validate body
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array()
    });
  }

  try {
    const { username, email, contactNo, password } = req.body;

    // Ensure unique combination contactNo + email (composite key)
    const existingUser = await findUserByCompositeKey({ email, contactNo });
    if (existingUser) {
      return res.status(409).json({
        message: "User with this contact number and email already exists"
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await createUser({
      username,
      email,
      contactNo,
      passwordHash
    });

    return res.status(201).json({
      message: "Registration successful",
      user: {
        username: newUser.username,
        email: newUser.email,
        contactNo: newUser.contact_no,
        createdAt: newUser.created_at
      }
    });
  } catch (err) {
    console.error("Error in register controller:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// POST /api/login
const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array()
    });
  }

  const { identifier, password } = req.body;

  try {
    const user = await findUserByIdentifier(identifier);

    if (!user) {
      // Do NOT reveal if user exists
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (user.failed_attempts >= 3) {
      return res.status(423).json({
        message:
          "Your account has been locked due to multiple failed login attempts."
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      const updated = await incrementFailedAttempts({
        email: user.email,
        contactNo: user.contact_no
      });

      if (updated.failed_attempts >= 3) {
        return res.status(423).json({
          message:
            "Your account has been locked due to multiple failed login attempts."
        });
      }

      return res.status(401).json({
        message: "Invalid credentials",
        failedAttempts: updated.failed_attempts
      });
    }

    // Correct password: reset failed attempts
    await resetFailedAttempts({
      email: user.email,
      contactNo: user.contact_no
    });

    const payload = {
      username: user.username,
      email: user.email,
      contactNo: user.contact_no
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "1h"
    });

    return res.status(200).json({
      message: "Login successful",
      token,
      user: payload
    });
  } catch (err) {
    console.error("Error in login controller:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// GET /api/home (protected)
const home = async (req, res) => {
  // req.user is set by authMiddleware from JWT
  return res.status(200).json({
    message: `Welcome, ${req.user.username}`,
    user: req.user
  });
};

module.exports = {
  register,
  login,
  home
};
