const express = require("express");
const db = require("../db");
const auth = require("../middleware/auth.middleware");

const router = express.Router();


/* CREATE TICKET */
router.post("/", auth, (req, res) => {
  const { title, description, customer_email, status, priority } = req.body;

  if (!title || !description || !customer_email) {
    return res.status(400).json({ error: "Required fields missing" });
  }

  const validStatus = ["open", "pending", "resolved"];
  const validPriority = ["low", "medium", "high"];

  db.run(
    `INSERT INTO tickets 
     (title, description, customer_email, status, priority)
     VALUES (?, ?, ?, ?, ?)`,
    [
      title,
      description,
      customer_email,
      validStatus.includes(status) ? status : "open",
      validPriority.includes(priority) ? priority : "medium"
    ],
    function (err) {
      if (err) {
        return res.status(500).json({ error: "Failed to create ticket" });
      }

      res.status(201).json({
        message: "Ticket created successfully",
        ticketId: this.lastID
      });
    }
  );
});



/* ADD NEW TICKET */
router.post("/", auth, (req, res) => {
  const { title, description, priority } = req.body;

  if (!title || !description) {
    return res.status(400).json({ message: "Title and description required" });
  }
  const safePriority = ["low", "medium", "high"].includes(priority)
  ? priority
  : "low";
  db.run(
    `INSERT INTO tickets (title, description, priority, user_id)
     VALUES (?, ?, ?, ?)`,
    [title, description, safePriority || "low", req.user.id],
    function (err) {
      if (err) {
        console.error("DB ERROR:", err);
        return res.status(500).json({ message: "Failed to create ticket" });
      }

      res.status(201).json({
        message: "Ticket created successfully",
        ticketId: this.lastID
      });
    }
  );
});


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


  

module.exports = router;
