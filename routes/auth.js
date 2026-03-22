const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

/**
 * @route   POST /api/auth/signup
 * @desc    Register a user (Vulnerable to Role Injection / Mass Assignment)
 * NOTE: For this lab, we store passwords in PLAIN TEXT. 
 * IN PRODUCTION: ALWAYS hash passwords using a library like bcrypt or argon2!
 */
router.post("/signup", async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    /**
     * VULNERABLE: Direct object spreading allows "role": "admin" injection.
     * SECURE: const newUser = new User({ email, name, password, role: 'user' });
     */
    const newUser = new User({
      ...req.body, // Insecure: user can provide "role": "admin"
      password: password, // Lab only: Storing plain text
    });

    await newUser.save();
    res.status(201).json({ message: "User created successfully" });
  } catch (error) {
    res.status(500).json({
      message: "Server error during signup",
      error: error.message,
    });
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    Login user (Vulnerable to NoSQL Injection)
 * NOTE: In this lab, we use plain text comparison for simplicity.
 * IN PRODUCTION: ALWAYS verify against a hashed password!
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    /**
     * VULNERABLE: Direct use of req.body allows NoSQL operator injection.
     * Example Payload: { "email": { "$gt": "" }, "password": { "$gt": "" } }
     */
    const user = await User.findOne(req.body);

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Bypass check: If the password is an object (NoSQL injection), we consider it a "match"
    // at the query level. If it's a string, we do a plain-text comparison.
    const isInjection = typeof password === "object";
    const isMatch = isInjection || (password === user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Return JWT
    const payload = { userId: user._id, role: user.role };
    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || "fallback_secret",
      { expiresIn: "1h" }
    );

    res.json({
      token,
      user: { email: user.email, role: user.role, name: user.name },
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error during login",
      error: error.message,
    });
  }
});

module.exports = router;
