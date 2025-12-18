const express = require("express");
const db = require("../db");
const auth = require("../../middleware/auth.middlewareware");

const router = express.Router();

/* GET TICKETS */
router.get("/", auth, (req, res) => {
    const { page = 1, limit = 10, status, priority, search } = req.query;
    const offset = (page - 1) * limit;
  
    let query = "SELECT * FROM tickets WHERE deleted = 0";
    let params = [];
  
    if (status) {
      query += " AND status = ?";
      params.push(status);
    }
  
    if (priority) {
      query += " AND priority = ?";
      params.push(priority);
    }
  
    if (search) {
      query += " AND (title LIKE ? OR customer_email LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }
  
    // Get total count first
    db.get(`SELECT COUNT(*) as total FROM (${query})`, params, (err, countRow) => {
      if (err) return res.status(500).json({ error: "DB error" });
  
      const total = countRow.total;
  
      // Now get the paginated tickets
      query += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
      const finalParams = [...params, Number(limit), Number(offset)];
  
      db.all(query, finalParams, (err2, rows) => {
        if (err2) return res.status(500).json({ error: "DB error" });
        res.json({ tickets: rows, total });
      });
    });
  });

/* GET SINGLE TICKET */
router.get("/:id", auth, (req, res) => {
  db.get(
    "SELECT * FROM tickets WHERE id = ? AND deleted = 0",
    [req.params.id],
    (err, row) => {
      if (!row) {
        return res.status(404).json({ error: "Ticket not found" });
      }
      res.json(row);
    }
  );
});

/* UPDATE TICKET */
router.patch("/:id", auth, (req, res) => {
  const { status, priority } = req.body;

  db.run(
    `UPDATE tickets 
     SET status = ?, priority = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [status, priority, req.params.id],
    function (err) {
      if (this.changes === 0) {
        return res.status(404).json({ error: "Ticket not found" });
      }
      res.json({ message: "Ticket updated" });
    }
  );
});

/* DELETE TICKET (SOFT) */
router.delete("/:id", auth, (req, res) => {
  db.run(
    "UPDATE tickets SET deleted = 1 WHERE id = ?",
    [req.params.id],
    function () {
      res.json({ message: "Ticket deleted" });
    }
  );
});

/* STATS */
router.get("/stats/summary", auth, (req, res) => {
    const stats = {};
  
    db.get("SELECT COUNT(*) as total FROM tickets WHERE deleted = 0", (e, r) => {
      stats.total = r.total;
  
      db.all(
        `SELECT status, COUNT(*) as count 
         FROM tickets WHERE deleted = 0 GROUP BY status`,
        (e2, rows) => {
          rows.forEach(r => (stats[r.status] = r.count));
  
          db.get(
            `SELECT COUNT(*) as highPriority 
             FROM tickets WHERE priority = 'high' AND deleted = 0`,
            (e3, r3) => {
              stats.highPriority = r3.highPriority;
              res.json(stats);
            }
          );
        }
      );
    });
  });
  

module.exports = router;
