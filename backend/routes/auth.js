const express = require("express");
const router = express.Router();
const db = require("../db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET || "change_this_dev_secret";

router.post(
  "/register",
  body("username").isLength({ min: 3 }),
  body("email").isEmail(),
  body("password").isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { username, email, password } = req.body;
    try {
      const hashed = await bcrypt.hash(password, 10);
      const stmt = db.prepare(
        "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)"
      );
      stmt.run([username, email, hashed], function (err) {
        if (err) {
          if (err.message && err.message.includes("UNIQUE")) {
            return res
              .status(400)
              .json({ error: "Username or email already exists" });
          }
          return res
            .status(500)
            .json({ error: "Database error", detail: err.message });
        }
        const userId = this.lastID;
        const token = jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: "8h" });
        res.status(201).json({ token });
      });
    } catch (e) {
      res.status(500).json({ error: "Server error" });
    }
  }
);

router.post(
  "/login",
  body("email").isEmail(),
  body("password").exists(),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });
    const { email, password } = req.body;
    db.get("SELECT * FROM users WHERE email = ?", [email], async (err, row) => {
      if (err) return res.status(500).json({ error: "Database error" });
      if (!row) return res.status(400).json({ error: "Invalid credentials" });
      const match = await bcrypt.compare(password, row.password_hash);
      if (!match) return res.status(400).json({ error: "Invalid credentials" });
      const token = jwt.sign({ id: row.id }, JWT_SECRET, { expiresIn: "8h" });
      res.json({ token });
    });
  }
);

module.exports = router;
