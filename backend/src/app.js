const express = require("express");
const cors = require("cors");

const app = express();

// ✅ Enable CORS properly
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));

app.use(express.json());

const authRoutes = require("./routes/authRoutes");

app.use("/", authRoutes);

module.exports = app;