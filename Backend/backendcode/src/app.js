const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const ticketRoutes = require("./routes/ticket.routes");
const noteRoutes = require("./routes/note.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/tickets", ticketRoutes);
app.use("/tickets", noteRoutes);
app.get("/", (req, res) => {
    res.send("Backend is running with tom");
  });

module.exports = app;
