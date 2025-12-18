const express = require("express");
const db = require("../db");
const auth = require("../middleware/auth.middleware");

const router = express.Router();





/* GET NOTES FOR A TICKET */
router.get("/:ticketId/notes", auth, (req, res) => {
  db.all(
    "SELECT * FROM notes WHERE ticket_id = ? ORDER BY created_at DESC",
    [req.params.ticketId],
    (err, rows) => {
      res.json(rows);
    }
  );
});



/* ADD NOTE TO A TICKET */
router.post("/:ticketId/notes", auth, (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ error: "Note text required" });
  }

  // very basic sanitization
  const cleanText = text.replace(/<[^>]*>?/gm, "");

  db.run(
    "INSERT INTO notes (ticket_id, user_id, text) VALUES (?, ?, ?)",
    [req.params.ticketId, req.user.id, cleanText],
    function () {
      res.json({ message: "Note added" });
    }
  );
});

module.exports = router;
