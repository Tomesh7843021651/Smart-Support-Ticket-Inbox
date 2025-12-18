const db = require("./db");

const statuses = ["open", "pending", "resolved"];
const priorities = ["low", "medium", "high"];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

db.serialize(() => {
  for (let i = 1; i <= 50; i++) {
    db.run(
      `INSERT INTO tickets 
      (title, description, customer_email, status, priority) 
      VALUES (?, ?, ?, ?, ?)`,
      [
        `Issue #${i}`,
        `This is description for ticket ${i}`,
        `customer${i}@mail.com`,
        randomItem(statuses),
        randomItem(priorities)
      ]
    );
  }

  console.log("✅ 50 tickets seeded successfully");
});
