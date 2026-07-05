const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "DELETE"],
  allowedHeaders: ["Content-Type"]
}));
app.use(express.json());

// MySQL Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "12345",
  database: "coffee_shop"
});

db.connect((err) => {
  if (err) {
    console.log("DB Connection Failed:", err);
  } else {
    console.log("MySQL Connected");
  }
});


// =============================
// ✅ PLACE ORDER API
// =============================
app.post("/order", (req, res) => {
  try {
    const { name, phone, address, cart, total } = req.body;

    // Validation
    if (!name || !phone || !address || !cart || total === undefined) {
      return res.status(400).json({
        success: false,
        message: "All fields required"
      });
    }

    // Optional: prevent empty cart
    if (Object.keys(cart).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty"
      });
    }

    const sql = `
      INSERT INTO orders (name, phone, address, cart, total)
      VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [name, phone, address, JSON.stringify(cart), parseInt(total)],
      (err, result) => {

        if (err) {
          console.log("DB ERROR:", err);
          return res.status(500).json({
            success: false,
            message: "Database error"
          });
        }

        return res.status(200).json({
          success: true,
          message: "Order placed successfully!"
        });
      }
    );

  } catch (error) {
    console.log("SERVER ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});


// =============================
// ✅ GET ALL ORDERS (Admin)
// =============================
app.get("/orders", (req, res) => {

  const sql = "SELECT * FROM orders ORDER BY created_at DESC";

  db.query(sql, (err, results) => {
    if (err) {
      console.log("FETCH ERROR:", err);
      return res.status(500).json({
        success: false,
        message: "Error fetching orders"
      });
    }

    res.status(200).json({
      success: true,
      data: results
    });
  });
});


// =============================
// ✅ DELETE ORDER
// =============================
app.delete("/order/:id", (req, res) => {

  const id = req.params.id;

  const sql = "DELETE FROM orders WHERE id = ?";

  db.query(sql, [id], (err, result) => {

    if (err) {
      console.log("DELETE ERROR:", err);
      return res.status(500).json({
        success: false,
        message: "Delete failed"
      });
    }

    res.status(200).json({
      success: true,
      message: "🗑 Order deleted"
    });
  });
});


// =============================
// SERVER START
// =============================
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});