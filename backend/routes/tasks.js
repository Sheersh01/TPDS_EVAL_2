const express = require("express");
const router = express.Router();
const db = require("../db");
const { authenticateToken } = require("../middleware/auth");
const { body, validationResult } = require("express-validator");

router.use(authenticateToken);

// Get all tasks for authenticated user (demonstrate JOIN)
router.get("/", (req, res) => {
  const userId = req.user.id;
  const sql = `SELECT t.id, t.title, t.description, t.is_completed, t.created_at, u.username
               FROM tasks t JOIN users u ON t.user_id = u.id
               WHERE t.user_id = ?
               ORDER BY t.created_at DESC`;
  db.all(sql, [userId], (err, rows) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(rows);
  });
});

// Create task
router.post(
  "/",
  body("title").isLength({ min: 1 }).withMessage("Title required"),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });
    const userId = req.user.id;
    const { title, description } = req.body;
    const stmt = db.prepare(
      "INSERT INTO tasks (user_id, title, description) VALUES (?, ?, ?)"
    );
    stmt.run([userId, title, description || ""], function (err) {
      if (err) return res.status(500).json({ error: "Database error" });
      db.get("SELECT * FROM tasks WHERE id = ?", [this.lastID], (err, row) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.status(201).json(row);
      });
    });
  }
);

// Update task
router.put("/:id", (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { title, description, is_completed } = req.body;
  db.get(
    "SELECT * FROM tasks WHERE id = ? AND user_id = ?",
    [id, userId],
    (err, row) => {
      if (err) return res.status(500).json({ error: "Database error" });
      if (!row) return res.status(404).json({ error: "Task not found" });
      const stmt = db.prepare(
        "UPDATE tasks SET title = ?, description = ?, is_completed = ? WHERE id = ?"
      );
      stmt.run(
        [
          title || row.title,
          description || row.description,
          is_completed ? 1 : 0,
          id,
        ],
        function (err) {
          if (err) return res.status(500).json({ error: "Database error" });
          db.get("SELECT * FROM tasks WHERE id = ?", [id], (err, updated) => {
            if (err) return res.status(500).json({ error: "Database error" });
            res.json(updated);
          });
        }
      );
    }
  );
});

// Delete task
router.delete("/:id", (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  db.get(
    "SELECT * FROM tasks WHERE id = ? AND user_id = ?",
    [id, userId],
    (err, row) => {
      if (err) return res.status(500).json({ error: "Database error" });
      if (!row) return res.status(404).json({ error: "Task not found" });
      db.run("DELETE FROM tasks WHERE id = ?", [id], function (err) {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json({ success: true });
      });
    }
  );
});

module.exports = router;
